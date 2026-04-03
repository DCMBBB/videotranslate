import React, { useState } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import type { ApiConfig } from '../types';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  config: ApiConfig;
  onSave: (config: ApiConfig) => void;
}

export function SettingsModal({ open, onClose, config, onSave }: SettingsModalProps) {
  const [draft, setDraft] = useState<ApiConfig>(config);
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  const handleChange = (field: keyof ApiConfig) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraft((prev: ApiConfig) => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <Modal open={open} onClose={onClose} title="API 设置">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            API 地址
          </label>
          <input
            type="url"
            value={draft.apiUrl}
            onChange={handleChange('apiUrl')}
            placeholder="https://api.openai.com/v1/audio/transcriptions"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-400 mt-1">兼容 OpenAI Whisper API 格式</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={draft.apiKey}
              onChange={handleChange('apiKey')}
              placeholder="sk-..."
              autoComplete="off"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 pr-10 text-sm
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label={showKey ? '隐藏' : '显示'}
            >
              {showKey ? (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          <p className="text-xs text-amber-600 mt-1">密钥仅存于会话内存，关闭标签后自动清除</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            模型
          </label>
          <input
            type="text"
            value={draft.model}
            onChange={handleChange('model')}
            placeholder="whisper-1"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            取消
          </Button>
          <Button variant="primary" onClick={handleSave}>
            保存
          </Button>
        </div>
      </div>
    </Modal>
  );
}
