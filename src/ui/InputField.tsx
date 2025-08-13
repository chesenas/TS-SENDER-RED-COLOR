import React from 'react';

export interface InputFormProps {
  label: string;
  placeholder: string;
  value?: string;
  type?: string;
  large?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

export function InputForm({ label, placeholder, value, type, large, onChange }: InputFormProps) {

  const baseInputStyles = `py-2 px-3 border border-zinc-300 
                          text-black hover:text-white  // 输入文字默认黑色，悬停白色
                          placeholder:text-zinc-500 hover:placeholder:text-white/70  // 占位文字同理
                          shadow-xs rounded-lg focus:ring-[4px] 
                          focus:ring-zinc-400/15 focus:outline-none 
                          hover:bg-red-400 transition-colors duration-200`;

  return (
    <div className="flex flex-col gap-1.5">

      <label className="text-black hover:text-white font-medium text-sm transition-colors duration-200">
        {label}
      </label>
      
      {large ? (
        <textarea
          className={`${baseInputStyles} h-24 align-text-top`}
          placeholder={placeholder}
          value={value || ''}
          onChange={onChange}
        />
      ) : (
        <input
          className={baseInputStyles}
          type={type || 'text'}
          placeholder={placeholder}
          value={value || ''}
          onChange={onChange}
        />
      )}
    </div>
  );
}
    