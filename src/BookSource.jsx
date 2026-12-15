import React from 'react';
import './bookSource.css';

export function BookExcerpt({ source }) {
  if (!source) return null;
  const { x, y, width, height, pageWidth, pageHeight, src, page } = source;
  return <span className="book-source-excerpt" style={{ aspectRatio: `${width} / ${height}` }}>
    <img src={src} loading="lazy" alt={`Original book entry, page ${page}`} style={{ width: `${pageWidth / width * 100}%`, maxWidth: 'none', left: `${-x / width * 100}%`, top: `${-y / height * 100}%`, height: `${pageHeight / height * 100}%` }} />
  </span>;
}

export function BookSourcePages({ chapter, expanded = false, label }) {
  if (!chapter?.sourcePages?.length) return null;
  return <details className="book-source-pages" open={expanded}>
    <summary>{label || `Source pages · ${chapter.sourceBook}`}</summary>
    <p>Searchable text was imported from a scan and may contain recognition errors. The original pages below preserve the book’s wording, readings, glosses and exercises.</p>
    {chapter.sourcePages.map(page => <figure key={page.number}>
      <figcaption>Book page {page.number} · <a href={page.src} target="_blank" rel="noreferrer">Open full page</a></figcaption>
      <img src={page.src} loading="lazy" alt={`${chapter.sourceBook}, page ${page.number}`} />
    </figure>)}
  </details>;
}

export function BookSourceExercises({ chapter }) {
  const sourcePages = chapter?.sourceExercisePages || [];
  if (!sourcePages.length) return <p>No separate exercise pages in this chapter. Open the source pages to study the additional readings.</p>;
  return <BookSourcePages chapter={{ ...chapter, sourcePages }} expanded label="Exercises · original book pages" />;
}
