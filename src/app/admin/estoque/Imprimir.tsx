"use client";

export function Imprimir() {
  return (
    <button type="button" className="btn btn-line" onClick={() => window.print()}>
      Imprimir estoque
    </button>
  );
}
