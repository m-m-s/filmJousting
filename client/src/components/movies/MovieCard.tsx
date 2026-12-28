import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button';
import { PinIcon } from '@/components/ui/PinIcon';
import { formatDate, formatMins } from '@/lib/utils';
import sword from '@/assets/sword.svg';
import letterboxdIcon from '@/assets/letterboxd.svg';
import imdbIcon from '@/assets/imdb.svg';
import { API_URL } from '@/config';

type MovieCardProps = {
    id: number;
    poster: string | null;
    title: string;
    overview: string;
    rating: number;
    voteCount?: number;
    releaseDate: number | string;
    onClick?: () => void;
    frame?: 'inset' | 'pinned' | 'thin';
    pinned?: boolean;
    onTogglePin?: () => void;
};

type MovieFactsProps = {
    id: number;
    title: string;
    rating: number;
    voteCount?: number;
    releaseDate: number | string;
    actions?: React.ReactNode;
    children?: React.ReactNode;
};

type FetchedDetails = { runtime: number | null; directors: string[]; imdbId: string | null };

const ExternalLink = ({ href, icon, label }: { href: string; icon: string; label: string }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="p-1 hover:opacity-70">
        <img src={icon} alt="" className="h-4 w-auto" />
    </a>
);

const MovieFacts = ({ id, title, rating, voteCount, releaseDate, actions, children }: MovieFactsProps) => {
    const [details, setDetails] = useState<FetchedDetails | 'unavailable' | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        fetch(`${API_URL}/api/tmdb/movie/${id}`, { signal: controller.signal })
            .then(res => {
                if (!res.ok) throw new Error(`movie/${id} responded ${res.status}`);
                return res.json();
            })
            .then(data => setDetails({ runtime: data.runtime, directors: data.directors, imdbId: data.imdb_id || null }))
            .catch((error) => {
                if (error instanceof DOMException && error.name === 'AbortError') return;
                console.error(`[MOVIE_DETAILS_FAILED]`, error);
                setDetails('unavailable');
            });

        return () => controller.abort();
    }, [id]);

    const fetchedText = (render: (d: FetchedDetails) => string) =>
        details === null ? 'Loading...' : details === 'unavailable' ? 'Unavailable' : render(details);

    const directorCount = details && details !== 'unavailable' ? details.directors.length : 1;
    const imdbId = details && details !== 'unavailable' ? details.imdbId : null;

    return (
        <>
        <div className="w-full flex items-stretch gap-1.5 sm:gap-3 pl-2 sm:px-2">
        <div className="flex-1 flex flex-col items-start min-w-0">
            {directorCount > 0 && (
            <h2><span className="font-bold pr-1">{directorCount > 1 ? 'Directors' : 'Director'}</span> {fetchedText(d => d.directors.join(', '))}</h2>
            )}
            <h2><span className="font-bold pr-1">Rating</span> {rating === 0 ? 'N/A' : rating.toFixed(1)} {voteCount !== undefined && <sub>with {voteCount.toLocaleString('en-US')} votes</sub>}</h2>
            <h2><span className="font-bold pr-1">Length</span> {fetchedText(d => d.runtime ? formatMins(d.runtime) : 'Unknown')}</h2>
            <h2><span className="font-bold pr-1">Released</span> {releaseDate === '' ? 'Coming Soon...' : formatDate(String(releaseDate))}</h2>
        </div>
        {actions && <div className="shrink-0 flex">{actions}</div>}
        </div>
        {children}
        <div className="flex items-center justify-center gap-1 py-2">
            {/* Letterboxd redirects /tmdb/<id>/ to the film's own page. */}
            <ExternalLink href={`https://letterboxd.com/tmdb/${id}/`} icon={letterboxdIcon} label={`${title} on Letterboxd`} />
            {imdbId && <ExternalLink href={`https://www.imdb.com/title/${imdbId}/`} icon={imdbIcon} label={`${title} on IMDb`} />}
        </div>
        </>
    );
};

export const MovieCard = ({id, poster, title, overview, rating, voteCount, releaseDate, onClick, frame = 'inset', pinned = false, onTogglePin}: MovieCardProps) => {
    const [cardState, setCardState] = useState<boolean>(false);

    return(
        <div className='flex flex-col items-center'>
            <div className={`w-full aspect-2/3 ${frame === 'thin' ? 'border border-black' : `border-2 border-black p-1 ${frame === 'pinned' ? 'outline-4 outline-black' : ''}`}`}>
                <button
                    onClick={onClick ?? (() => setCardState(true))}
                    aria-label={pinned ? `${title}, pinned` : undefined}
                    className="block w-full h-full p-0 border-0 bg-transparent cursor-pointer"
                >
                    {poster ? (
                    <img
                        src={`https://image.tmdb.org/t/p/w185${poster}`}
                        alt={title}
                        className="w-full h-full object-cover hover:opacity-90"
                        />
                    ) : (
                    <div className="w-full h-full flex items-center justify-center border-2 border-black p-2 text-sm text-center">{title}</div>
                    )}
                </button>
            </div>
            <div className='flex justify-center w-full'>
            {onClick && (
                <Button onClick={() => setCardState(true)} className='text-sm underline underline-offset-2 p-1'>Movie Details</Button>
            )}
            </div>

            <Modal isOpen={cardState} onClose={() => setCardState(false)} align="center" label={title}>
                <div className="flex flex-col items-center gap-2 max-w-md mx-auto">
                    <div className="flex items-center justify-center w-full gap-2">
                        <img src={sword} alt="" className="flex-1 min-w-0 w-full h-auto max-w-24 -scale-x-100" />
                        {poster ? (
                        <div className="relative flex-[3] min-w-0 w-full max-w-72 aspect-2/3">
                            <img
                                src={`https://image.tmdb.org/t/p/w185${poster}`}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                            <img
                                src={`https://image.tmdb.org/t/p/w500${poster}`}
                                alt={title}
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        </div>
                        ) : (
                        <div className="flex-[3] min-w-0 w-full max-w-72 aspect-2/3 flex items-center justify-center border-2 border-black p-2 text-center">{title}</div>
                        )}
                        <img src={sword} alt="" className="flex-1 min-w-0 w-full h-auto max-w-24" />
                    </div>
                    <h1 className="text-xl font-bold">{title}</h1>
                    <MovieFacts
                        key={id}
                        id={id}
                        title={title}
                        rating={rating}
                        voteCount={voteCount}
                        releaseDate={releaseDate}
                        actions={onTogglePin && (
                            <Button variant="sort" onClick={onTogglePin} aria-pressed={pinned} className="flex flex-col items-center justify-center gap-1 w-14 px-1 text-sm sm:w-20 sm:text-base">
                                <PinIcon filled={pinned} className="w-6 h-6" />
                                {pinned ? 'Pinned' : 'Pin'}
                            </Button>
                        )}
                    >
                        <p className="drop-cap px-2">{overview}</p>
                    </MovieFacts>
                </div>
                </Modal>
        </div>
    )
};