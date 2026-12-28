import { useState, useEffect, useCallback } from 'react'
import { JoustSetup } from './JoustSetup';
import { roundsFor, byesFor } from '@/lib/joust';
import { JoustMatchup } from './JoustMatchup';
import { JoustWinner } from './JoustWinner';
import type { ScoredMovie } from '@/types';

type JoustSnapshot = {
    bracketedMovies: [ScoredMovie, ScoredMovie][] | null | undefined;
    byes: ScoredMovie[];
    winners: ScoredMovie[];
    currentRound: number;
    rounds: number;
    finalWinner: ScoredMovie | null;
};

const bracketing = (movies: ScoredMovie[]) => {
    const bracketedMovies: [ScoredMovie, ScoredMovie][] = []
    for (let i=0; i < movies.length /2; i++){
        const pair: [ScoredMovie, ScoredMovie] = [movies[i], movies[movies.length -1 - i]];
        bracketedMovies.push(pair);
    }
    return bracketedMovies;
};

type JoustProps = {
    movies: ScoredMovie[];
    pinned?: boolean;
    onInProgressChange?: (inProgress: boolean) => void;
    onUndoChange?: (undo: (() => void) | null) => void;
};

export const Joust = ({ movies, pinned = false, onInProgressChange, onUndoChange }: JoustProps) => {
    const [bracketedMovies, setBracketedMovies] = useState<[ScoredMovie, ScoredMovie][]|null>();
    const [byes, setByes] = useState<ScoredMovie[]>([]);
    const [rounds, setRounds] = useState<number>(0);
    const [currentRound, setCurrentRound] = useState<number>(0);
    const [winners, setWinners] = useState<ScoredMovie[]>([]);
    const [finalWinner, setFinalWinner] = useState<ScoredMovie | null>(null);
    const [bracketSize, setBracketSize] = useState<number>(0);
    const [history, setHistory] = useState<JoustSnapshot[]>([]);

    const matchUp = bracketedMovies ? bracketedMovies[winners.length] : null;

    const startJoust = (contenders: ScoredMovie[]) => {
        for (const movie of contenders) {
            if (!movie.poster_path) continue;
            const img = new Image();
            img.src = `https://image.tmdb.org/t/p/w185${movie.poster_path}`;
        }
        const byeCount = byesFor(contenders.length);
        setHistory([]);
        setRounds(roundsFor(contenders.length));
        setBracketSize(contenders.length);
        setCurrentRound(1);
        setByes(contenders.slice(0, byeCount));
        setBracketedMovies(bracketing(contenders.slice(byeCount)));
    };

    const joust = (winner:ScoredMovie) => {
        setHistory(prev => [...prev, { bracketedMovies, byes, winners, currentRound, rounds, finalWinner }]);
        if (currentRound === rounds) {
            setFinalWinner(winner);
            setRounds(0);
            setWinners([]);
            setCurrentRound(0);
        } else if (bracketedMovies && winners.length === bracketedMovies.length - 1) {
            const updatedWinners = [...byes, ...winners, winner];
            setByes([]);
            setWinners([]);
            setCurrentRound(prev => prev + 1);
            setBracketedMovies(bracketing(updatedWinners));
        } else {
            setWinners([...winners, winner]);
        }};

    const undoJoust = useCallback(() => {
        setHistory(prev => {
            if (prev.length === 0) return prev;
            const last = prev[prev.length - 1];
            setBracketedMovies(last.bracketedMovies);
            setByes(last.byes);
            setWinners(last.winners);
            setCurrentRound(last.currentRound);
            setRounds(last.rounds);
            setFinalWinner(last.finalWinner);
            return prev.slice(0, -1);
        });
    }, []);

    const joustInProgress = currentRound > 0 && !finalWinner;
    useEffect(() => {
        onInProgressChange?.(joustInProgress);
    }, [joustInProgress, onInProgressChange]);

    useEffect(() => {
        onUndoChange?.(history.length > 0 ? undoJoust : null);
    }, [history.length, undoJoust, onUndoChange]);

    return (
        <div className='flex flex-col items-center'>
            {currentRound === 0 && !finalWinner && (
                <JoustSetup movies={movies} pinned={pinned} onStart={startJoust} />
            )}
            {currentRound > 0 && matchUp && (
                <JoustMatchup
                    key={`${matchUp[0].id}-${matchUp[1].id}`}
                    matchUp={matchUp}
                    currentRound={currentRound}
                    totalRounds={rounds}
                    onPick={joust}
                />
            )}
            {finalWinner && <JoustWinner winner={finalWinner} beaten={bracketSize - 1} />}
        </div>
    );
};
