import React from 'react';
import styles from './Controls.module.css';

interface ControlsProps {
  color: string;
  setColor: (color: string) => void;
  lineWidth: number;
  setLineWidth: (size: number) => void;
  onClear: () => void;
}

const Controls: React.FC<ControlsProps> = ({ color, setColor, lineWidth, setLineWidth, onClear }) => {
  return (
    <div className={styles.controls}>
      <div className={styles.setting}>
        <label htmlFor="color">Color:</label>
        <input
          type="color"
          id="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className={styles.colorPicker}
        />
      </div>
      <div className={styles.setting}>
        <label htmlFor="lineWidth">Line Width:</label>
        <input
          type="range"
          id="lineWidth"
          min="1"
          max="20"
          value={lineWidth}
          onChange={(e) => setLineWidth(Number(e.target.value))}
          className={styles.slider}
        />
        <span>{lineWidth}</span>
      </div>
      <button onClick={onClear} className={styles.button}>Clear Canvas</button>
    </div>
  );
};

export default Controls;