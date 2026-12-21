function ConfirmDialog({
    title,
    message,
    confirmText,
    loadingText,
    isLoading,
    onConfirm,
    onCancel
}) {
    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="w-[380px] bg-[#202c33] rounded-xl p-6 shadow-xl"
            >
                <h2 className="text-lg font-semibold">
                    {title}
                </h2>

                <p className="text-gray-400 mt-3 text-sm">
                    {message}
                </p>

                <div className="flex justify-end gap-4 mt-6">
                    <button
                        onClick={onCancel}
                        disabled={isLoading}
                        className="text-gray-400 hover:text-white"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg disabled:opacity-50"
                    >
                        {isLoading ? loadingText : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;