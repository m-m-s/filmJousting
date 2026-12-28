import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { PinIcon } from '@/components/ui/PinIcon';
import { ConfirmOverlay } from '@/components/ui/ConfirmOverlay';
import { MovieCard } from '@/components/movies/MovieCard';
import type { ScoredMovie } from '@/types';

type PinnedPanelProps = {
    pinnedMovies: ScoredMovie[];
    onTogglePin: (movie: ScoredMovie) => void;
    onClear: () => void;
    onJoust: () => void;
};

export const PinnedPanel = ({ pinnedMovies, onTogglePin, onClear, onJoust }: PinnedPanelProps) => {
    const [open, setOpen] = useState(false);
    const [confirmingClear, setConfirmingClear] = useState(false);

    return (
        <>
            {pinnedMovies.length > 0 && (
            <button
                type="button"
                onClick={() => { setConfirmingClear(false); setOpen(true); }}
                aria-haspopup="dialog"
                aria-label={`Pinned (${pinnedMovies.length})`}
                className="group fixed right-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2 bg-[url('/paper.webp')] border-2 border-r-0 border-black px-1 py-3 font-bold"
            >
                <PinIcon filled className="w-4 h-4" />
                <span className="[writing-mode:vertical-rl] leading-none group-hover:underline underline-offset-3">Pinned</span>
                <span className="min-w-5 bg-black text-[#FCF8F9] px-1 py-0.5 text-sm leading-none text-center">{pinnedMovies.length}</span>
            </button>
            )}
            <Modal isOpen={open} onClose={() => setOpen(false)} align="right" label="Pinned movies">
                <div className="flex flex-col gap-4">
                    <h1 className="text-2xl font-bold text-center -mb-2">Pinned Movies</h1>
                    {pinnedMovies.length === 0 ? (
                    <p className="text-sm text-center">Nothing pinned yet. Pin any movie to keep it here while you search.</p>
                    ) : (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:gap-y-5">
                        {pinnedMovies.map(m => (
                            <div key={m.id} className="flex flex-col items-center">
                                <MovieCard
                                    id={m.id}
                                    poster={m.poster_path}
                                    title={m.title}
                                    overview={m.overview}
                                    rating={m.vote_average}
                                    voteCount={m.vote_count}
                                    releaseDate={m.release_date}
                                    pinned
                                    onTogglePin={() => onTogglePin(m)}
                                />
                                <Button variant="sort" onClick={() => onTogglePin(m)} aria-label={`Remove ${m.title}`} className="text-sm p-1">Remove</Button>
                            </div>
                        ))}
                    </div>
                    )}
                    <div className="flex flex-col items-center gap-1">
                        <Button variant="search" onClick={onJoust} disabled={pinnedMovies.length < 3} disabledReason="JOUST_NOT_ENOUGH_PINS" className="font-bold">Joust Movies</Button>
                        {pinnedMovies.length > 0 && <Button variant="sort" onClick={() => setConfirmingClear(true)} className="text-sm p-1">Clear all</Button>}
                    </div>
                </div>
                {confirmingClear && (
                    <ConfirmOverlay
                        message={`Unpin all ${pinnedMovies.length} movies?`}
                        stayLabel="Keep them"
                        confirmLabel="Clear all"
                        onStay={() => setConfirmingClear(false)}
                        onConfirm={() => { setConfirmingClear(false); onClear(); }} />
                )}
            </Modal>
        </>
    );
};
