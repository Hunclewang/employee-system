import { useState, useCallback } from 'react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700"
          >
            取消
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            确认
          </button>
        </div>
      </div>
    </div>
  );
};

const useConfirm = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [config, setConfig] = useState({
    title: '确认操作',
    message: '确定要执行此操作吗？',
    onConfirm: () => {},
  });

  const confirm = useCallback((options) => {
    setConfig({
      title: options.title || '确认操作',
      message: options.message || '确定要执行此操作吗？',
      onConfirm: options.onConfirm || (() => {}),
    });
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const Dialog = useCallback(() => (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={close}
      onConfirm={config.onConfirm}
      title={config.title}
      message={config.message}
    />
  ), [isOpen, close, config]);

  return { confirm, Dialog };
};

export { ConfirmDialog, useConfirm };