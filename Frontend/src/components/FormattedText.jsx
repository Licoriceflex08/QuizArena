import React, { useState, useEffect } from 'react';

const FormattedText = ({ text }) => {
  const [katexLoaded, setKatexLoaded] = useState(false);

  useEffect(() => {
    // Check if KaTeX is loaded on the window object
    const checkKatex = () => {
      if (window.katex) {
        setKatexLoaded(true);
      } else {
        setTimeout(checkKatex, 100);
      }
    };
    checkKatex();
  }, []);

  if (!text) return null;

  const parseContent = (inputText) => {
    // 1. Split by Code Blocks (```)
    const codeParts = inputText.split(/(```[\s\S]*?```)/g);
    
    return codeParts.map((part, idx) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const content = part.slice(3, -3).replace(/^[a-z]+\n/, ''); // Strip lang identifier
        return (
          <div key={idx} className="my-3 p-3 bg-slate-900 rounded-lg border border-slate-700 font-mono text-sm overflow-x-auto text-emerald-400 shadow-inner">
            <pre>{content}</pre>
          </div>
        );
      }

      // 2. Split remaining text by Inline Code (`)
      const inlineCodeParts = part.split(/(`[^`]+`)/g);

      return (
        <span key={idx}>
          {inlineCodeParts.map((subPart, subIdx) => {
             if (subPart.startsWith('`') && subPart.endsWith('`')) {
               return (
                 <code key={subIdx} className="mx-1 px-1.5 py-0.5 bg-slate-700 rounded text-emerald-300 font-mono text-sm border border-slate-600">
                   {subPart.slice(1, -1)}
                 </code>
               );
             }

             // 3. Split remaining text by LaTeX ($$ or $)
             const mathParts = subPart.split(/(\$\$[\s\S]*?\$\$|\$[^$]+?\$)/g);

             return (
               <span key={subIdx}>
                 {mathParts.map((mathPart, mathIdx) => {
                   if (mathPart.startsWith('$$') && mathPart.endsWith('$$')) {
                      const latex = mathPart.slice(2, -2);
                      if (katexLoaded) {
                        try {
                           const html = window.katex.renderToString(latex, { displayMode: true, throwOnError: false });
                           return <span key={mathIdx} dangerouslySetInnerHTML={{ __html: html }} />;
                        } catch(e) { return mathPart; }
                      }
                      return <span key={mathIdx} className="text-yellow-400 font-mono">{mathPart}</span>;
                   } else if (mathPart.startsWith('$') && mathPart.endsWith('$')) {
                      const latex = mathPart.slice(1, -1);
                      if (katexLoaded) {
                        try {
                           const html = window.katex.renderToString(latex, { displayMode: false, throwOnError: false });
                           return <span key={mathIdx} dangerouslySetInnerHTML={{ __html: html }} />;
                        } catch(e) { return mathPart; }
                      }
                      return <span key={mathIdx} className="text-yellow-400 font-mono">{mathPart}</span>;
                   }
                   return mathPart;
                 })}
               </span>
             );
          })}
        </span>
      );
    });
  };

  return <div className="leading-relaxed">{parseContent(text)}</div>;
};

export default FormattedText;