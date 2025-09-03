import React from 'react';

interface ControlsProps {
  onColorChange: (color: string) => void;
  onBrushSizeChange: (size: number) => void;
  onErase: () => void;
  onClear: () => void;
}

const Controls: React.FC<ControlsProps> = ({ onColorChange, onBrushSizeChange, onErase, onClear }) => {
  return (
    <div className="controls">
      <input type="color" onChange={(e) => onColorChange(e.target.value)} />
      <input
        type="range"
        min="1"
        max="20"
        defaultValue="5"
        onChange={(e) => onBrushSizeChange(parseInt(e.target.value, 10))}
      />
      <button onClick={onErase}>Erase</button>
      <button onClick={onClear}>Clear</button>
    </div>
  );
};

export default Controls;