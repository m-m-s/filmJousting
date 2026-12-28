type ConfirmOverlayProps = {
    message: string;
    stayLabel: string;
    confirmLabel: string;
    onStay: () => void;
    onConfirm: () => void;
};

export const ConfirmOverlay = ({ message, stayLabel, confirmLabel, onStay, onConfirm }: ConfirmOverlayProps) => (
    <div
        className="absolute inset-0 z-10 flex items-center justify-center bg-black/80 px-6"
        onClick={(e) => e.stopPropagation()}>
        <div className="bg-[url('/paper.webp')] border-3 bg-white p-5 text-center">
            <p className="mb-4">{message}</p>
            <div className="flex flex-wrap justify-center gap-3">
                <button
                    autoFocus
                    className="border-3 px-3 py-1 hover:bg-black hover:text-white"
                    onClick={onStay}>{stayLabel}</button>
                <button
                    className="border-3 px-3 py-1 hover:bg-black hover:text-white"
                    onClick={onConfirm}>{confirmLabel}</button>
            </div>
        </div>
    </div>
);
