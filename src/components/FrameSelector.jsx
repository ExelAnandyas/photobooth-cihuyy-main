import React from 'react';

export default function FrameSelector({ frames, selectedFrame, onSelectFrame }) {
  return (
    <div className="mt-6 w-full max-w-md">
      <p className="text-center text-gray-400 mb-2 font-medium">Pilih Frame Cihuyy Mu:</p>
      <div className="flex justify-center gap-4">
        {frames.map((frame) => (
          <button
            key={frame.id}
            onClick={() => onSelectFrame(frame.src)}
            className={`p-1 rounded-lg border-2 transition-all ${
              selectedFrame === frame.src 
                ? 'border-amber-400 scale-105 bg-amber-400/10' 
                : 'border-gray-700 hover:border-gray-500'
            }`}
          >
            {/* Box pengganti gambar jika aset PNG belum ada */}
            <div className="w-16 h-12 bg-neutral-800 rounded flex items-center justify-center border border-neutral-700">
              <span className="text-[10px] text-gray-400 text-center font-bold px-1 line-clamp-2">
                {frame.name}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}