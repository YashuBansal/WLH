import { useState, KeyboardEvent } from 'react';
import { X } from 'lucide-react';

interface TagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
  placeholder: string;
  theme: string;
}

export function TagInput({ tags, setTags, placeholder, theme }: TagInputProps) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // When Enter is pressed, add the tag
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      
      // Avoid duplicate tags
      if (!tags.includes(inputValue.trim())) {
        setTags([...tags, inputValue.trim()]);
      }
      
      setInputValue('');
    }
    
    // When Backspace is pressed on empty input, remove last tag
    if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div
      className="w-full px-2 py-1 rounded-lg border transition-all duration-300 focus-within:ring-2 focus-within:ring-blue-500 flex flex-wrap gap-1.5 items-center min-h-[34px]"
      style={{
        backgroundColor: theme === 'dark' ? '#374151' : 'white',
        borderColor: theme === 'dark' ? '#4b5563' : '#e5e7eb'
      }}
    >
      {/* Display tags as chips */}
      {tags.map((tag, index) => (
        <div
          key={index}
          className="flex items-center gap-1 px-2 py-0.5 rounded transition-all duration-200"
          style={{
            backgroundColor: '#22B573',
            color: 'white',
            fontFamily: 'Inter, sans-serif',
            fontSize: '12px',
            fontWeight: 500
          }}
        >
          <span>{tag}</span>
          <button
            type="button"
            onClick={() => removeTag(tag)}
            className="hover:bg-white/20 rounded-full p-0.5 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
      
      {/* Input field */}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : ''}
        className="flex-1 min-w-[120px] bg-transparent outline-none"
        style={{
          color: theme === 'dark' ? '#f1f5f9' : '#1e293b',
          fontFamily: 'Inter, sans-serif',
          fontSize: '13px',
          fontWeight: 500
        }}
      />
    </div>
  );
}
