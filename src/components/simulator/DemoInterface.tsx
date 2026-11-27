import { useId, useState } from 'react'

export function DemoInterface({
  contrastFix = false,
  largeText = false,
  reducedMotion = false,
  highContrast = false,
}: {
  contrastFix?: boolean
  largeText?: boolean
  reducedMotion?: boolean
  highContrast?: boolean
}) {
  const heading = useId()
  const [qty, setQty] = useState(1)
  const helper = contrastFix || highContrast ? 'text-slate-700 bg-white' : 'text-gray-400 bg-gray-100'
  const cta = highContrast ? 'bg-black text-white' : 'bg-violet-500 text-white'
  const type = largeText ? 'text-lg' : 'text-[12px]'

  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 bg-white text-slate-900 shadow-2xl ${largeText ? 'scale-[1.03]' : ''}`}>
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <p className="text-sm font-semibold" id={heading}>
          Northwind Checkout
        </p>
        <button
          type="button"
          aria-label="More actions"
          className="h-5 w-5 rounded bg-slate-200 text-[10px] leading-5"
        >
          •••
        </button>
      </header>
      <div className="grid gap-4 p-4 sm:grid-cols-[1fr_0.9fr]">
        <div>
          <div className="h-28 rounded-xl bg-gradient-to-br from-violet-200 to-cyan-100" />
          <h2 className="mt-3 text-base font-semibold">Aether Headphones</h2>
          <p className={`${type} ${helper} mt-1 rounded px-2 py-1`}>
            Limited drop. Ships in 3–5 days. Color accuracy may vary.
          </p>
          <label className="mt-3 block text-sm font-medium" htmlFor="qty">
            Quantity
          </label>
          <div className="mt-1 flex items-center gap-2">
            <button type="button" className="h-8 w-8 rounded border" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
              −
            </button>
            <input id="qty" className="h-8 w-12 rounded border text-center" value={qty} readOnly />
            <button type="button" className="h-8 w-8 rounded border" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
              +
            </button>
          </div>
        </div>
        <aside className="rounded-xl bg-slate-50 p-3">
          <p className="text-sm font-medium">Order summary</p>
          <div className="mt-2 flex justify-between text-sm">
            <span>Subtotal</span>
            <span>${(189 * qty).toFixed(0)}</span>
          </div>
          <button
            type="button"
            className={`mt-4 w-full rounded-lg py-2 text-sm font-semibold ${cta} ${reducedMotion ? '' : 'animate-pulse'}`}
          >
            Pay now
          </button>
          <p className={`mt-2 ${type} ${helper} rounded px-2 py-1`}>By paying you agree to terms that are easy to miss.</p>
        </aside>
      </div>
    </div>
  )
}
