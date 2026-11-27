import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, Lock, Mail, Sparkles, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useReducedMotion } from '../hooks/useReducedMotion'

export function SignupPage() {
  const reduce   = useReducedMotion()
  const navigate = useNavigate()

  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [showCf,   setShowCf]   = useState(false)
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  /* Password strength 0–4 */
  function strength(pw: string) {
    let score = 0
    if (pw.length >= 8)            score++
    if (/[A-Z]/.test(pw))          score++
    if (/[0-9]/.test(pw))          score++
    if (/[^A-Za-z0-9]/.test(pw))   score++
    return score
  }
  const pwStrength   = strength(password)
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][pwStrength] ?? ''
  const strengthColor = ['', 'bg-rose-500', 'bg-amber-500', 'bg-cyan-400', 'bg-emerald-400'][pwStrength] ?? 'bg-white/10'

  function validate() {
    if (!name.trim())             return 'Name is required.'
    if (!email.trim())            return 'Email is required.'
    if (!/\S+@\S+\.\S+/.test(email)) return 'Enter a valid email address.'
    if (password.length < 6)      return 'Password must be at least 6 characters.'
    if (password !== confirm)     return 'Passwords do not match.'
    return ''
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const msg = validate()
    if (msg) { setError(msg); return }
    setError('')
    setLoading(true)

    // Simulated registration — replace with real API call
    await new Promise((r) => setTimeout(r, 1300))
    setLoading(false)
    navigate('/dashboard')
  }

  return (
    <div className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-16">

      <motion.div
        className="w-full max-w-md"
        initial={reduce ? false : { opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Glass card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-2xl backdrop-blur-xl">

          {/* Scan shimmer */}
          {!reduce && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
              style={{ animation: 'scan 4s ease-in-out 0.8s infinite' }}
              aria-hidden="true"
            />
          )}

          {/* Ambient glow */}
          {!reduce && (
            <div
              className="pointer-events-none absolute -top-20 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-cyan-500/15 blur-3xl"
              aria-hidden="true"
            />
          )}

          {/* Header */}
          <div className="relative mb-8 text-center">
            <motion.div
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 shadow-lg shadow-cyan-400/25"
              animate={reduce ? undefined : { rotate: [0, -6, 6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Sparkles className="h-6 w-6 text-white" />
            </motion.div>
            <h1 className="text-2xl font-semibold">Create your account</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Free forever · No credit card required
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="relative space-y-4">

            {/* Name */}
            <div className="space-y-1.5">
              <label htmlFor="signup-name" className="block text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError('') }}
                  placeholder="Jane Smith"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/50 outline-none transition focus:border-violet-500/60 focus:bg-white/8 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError('') }}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/50 outline-none transition focus:border-violet-500/60 focus:bg-white/8 focus:ring-2 focus:ring-violet-500/20"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="signup-password" className="block text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
                <input
                  id="signup-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError('') }}
                  placeholder="Min. 6 characters"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-11 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/50 outline-none transition focus:border-violet-500/60 focus:bg-white/8 focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="button"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] transition hover:text-[var(--text)]"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Strength meter */}
              {password.length > 0 && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((n) => (
                      <motion.div
                        key={n}
                        className={`h-1 flex-1 rounded-full transition-colors duration-300 ${n <= pwStrength ? strengthColor : 'bg-white/10'}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.25, delay: n * 0.04 }}
                      />
                    ))}
                  </div>
                  <p className={`text-xs ${['', 'text-rose-400', 'text-amber-400', 'text-cyan-400', 'text-emerald-400'][pwStrength]}`}>
                    {strengthLabel}
                  </p>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div className="space-y-1.5">
              <label htmlFor="signup-confirm" className="block text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
                <input
                  id="signup-confirm"
                  type={showCf ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => { setConfirm(e.target.value); setError('') }}
                  placeholder="Re-enter password"
                  className={`w-full rounded-xl border bg-white/5 py-3 pl-10 pr-11 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/50 outline-none transition focus:bg-white/8 focus:ring-2 ${
                    confirm && confirm !== password
                      ? 'border-rose-500/50 focus:border-rose-500/60 focus:ring-rose-500/20'
                      : confirm && confirm === password
                      ? 'border-emerald-500/50 focus:border-emerald-500/60 focus:ring-emerald-500/20'
                      : 'border-white/10 focus:border-violet-500/60 focus:ring-violet-500/20'
                  }`}
                />
                <button
                  type="button"
                  aria-label={showCf ? 'Hide confirmation' : 'Show confirmation'}
                  onClick={() => setShowCf((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] transition hover:text-[var(--text)]"
                >
                  {showCf ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-400/20 transition hover:brightness-110 disabled:opacity-70"
            >
              {!reduce && (
                <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-12 bg-white/20 transition-transform duration-500 group-hover:translate-x-full" aria-hidden="true" />
              )}
              <span className="relative">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Creating account…
                  </span>
                ) : 'Create Account'}
              </span>
            </button>

            {/* Terms note */}
            <p className="text-center text-xs text-[var(--muted)]/60">
              By signing up you agree to our{' '}
              <span className="cursor-default text-[var(--muted)] underline underline-offset-2">Terms</span>
              {' '}and{' '}
              <span className="cursor-default text-[var(--muted)] underline underline-offset-2">Privacy Policy</span>.
            </p>
          </form>

          {/* Divider */}
          <div className="relative my-6 flex items-center gap-3 text-xs text-[var(--muted)]">
            <div className="h-px flex-1 bg-white/8" />
            Already have an account?
            <div className="h-px flex-1 bg-white/8" />
          </div>

          {/* Login link */}
          <Link
            to="/login"
            className="block w-full rounded-xl border border-white/10 bg-white/4 py-3 text-center text-sm font-medium text-[var(--text)] transition hover:border-cyan-500/40 hover:bg-cyan-500/8 hover:text-cyan-300"
          >
            Sign in instead →
          </Link>
        </div>

        {/* Back to home */}
        <p className="mt-6 text-center text-xs text-[var(--muted)]">
          <Link to="/" className="transition hover:text-[var(--text)]">
            ← Back to home
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
