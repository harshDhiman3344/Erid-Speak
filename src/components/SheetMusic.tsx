import { useEffect, useRef } from 'react';
import { Renderer, Stave, StaveNote, Formatter, Accidental } from 'vexflow';

interface SheetMusicProps {
  chords: string[][];
}

export const SheetMusic: React.FC<SheetMusicProps> = ({ chords }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = '';

    if (chords.length === 0) {
      const renderer = new Renderer(containerRef.current, Renderer.Backends.SVG);
      renderer.resize(300, 130);
      const context = renderer.getContext();
      context.setFillStyle('#2d2424');
      context.setStrokeStyle('#2d2424');

      const stave = new Stave(10, 5, 280);
      stave.addClef('treble');
      stave.setContext(context).draw();
      return;
    }

    const noteWidth = 90;
    const padding = 50;
    const staveWidth = chords.length * noteWidth + padding + 30;
    const height = 130;

    const renderer = new Renderer(containerRef.current, Renderer.Backends.SVG);
    renderer.resize(staveWidth, height);
    const context = renderer.getContext();

    context.setFillStyle('#2d2424');
    context.setStrokeStyle('#2d2424');

    const stave = new Stave(10, 5, staveWidth - 20);
    stave.addClef('treble');
    stave.setContext(context).draw();

    try {
      const staveNotes = chords.map((chord) => {
        const keys = chord.map((note) => {
          const match = note.match(/^([A-G])(#|b)?(\d)$/i);
          if (!match) return 'c/4';
          const letter = match[1].toLowerCase();
          const accidental = match[2] || '';
          const octave = match[3];
          return `${letter}${accidental}/${octave}`;
        });

        const staveNote = new StaveNote({
          keys,
          duration: 'q'
        });

        staveNote.setStyle({ fillStyle: '#2d2424', strokeStyle: '#2d2424' });

        chord.forEach((note, idx) => {
          const match = note.match(/^([A-G])(#|b)?(\d)$/i);
          if (match && match[2]) {
            staveNote.addModifier(new Accidental(match[2]), idx);
          }
        });

        return staveNote;
      });

      Formatter.FormatAndDraw(context, stave, staveNotes);

      const svgElement = containerRef.current.querySelector('svg');
      if (svgElement) {
        svgElement.style.filter = 'none';
        svgElement.querySelectorAll('path').forEach((path) => {
          const currentStroke = path.getAttribute('stroke');
          const currentFill = path.getAttribute('fill');
          if (currentStroke === '#000000' || currentStroke === 'black' || !currentStroke) {
            path.setAttribute('stroke', '#2d2424');
          }
          if (currentFill === '#000000' || currentFill === 'black' || !currentFill) {
            path.setAttribute('fill', '#2d2424');
          }
        });
      }
    } catch (err) {
      console.error('VexFlow rendering error:', err);
    }
  }, [chords]);

  return (
    <div 
      className="scrollbar-thin"
      style={{
        width: '100%',
        overflowX: 'auto',
        background: '#fff9e6',
        padding: '6px',
        border: '2px solid #2d2424',
        borderRadius: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start'
      }}
    >
      <div ref={containerRef} style={{ minWidth: '100%' }} />
    </div>
  );
};
