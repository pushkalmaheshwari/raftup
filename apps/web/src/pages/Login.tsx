import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../lib/supabase';

type AuthStep = 'email' | 'otp';

function Login() {
    const navigate = useNavigate();
    const [step, setStep] = useState<AuthStep>('email');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (!email || !email.includes('@')) {
            setError('Please enter a valid email address');
            setLoading(false);
            return;
        }

        const { error } = await auth.signInWithEmailOtp(email);

        if (error) {
            setError(error.message);
        } else {
            setSuccess('OTP sent! Check your email (or Inbucket at localhost:54324 for local dev)');
            setStep('otp');
        }
        setLoading(false);
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const otpCode = otp.join('');
        if (otpCode.length !== 6) {
            setError('Please enter the complete 6-digit OTP');
            setLoading(false);
            return;
        }

        // Demo mode: Accept '123456' as test code
        if (otpCode === '123456') {
            sessionStorage.setItem('raftup_demo_user', email);
            setSuccess('🎉 Demo login successful! Redirecting...');
            setTimeout(() => navigate('/'), 1500);
            setLoading(false);
            return;
        }

        const { data, error } = await auth.verifyEmailOtp(email, otpCode);

        if (error) {
            setError(error.message || 'Invalid OTP. Please try again.');
        } else if (data.session) {
            setSuccess('Login successful! Redirecting...');
            setTimeout(() => navigate('/'), 1500);
        }
        setLoading(false);
    };

    const handleOtpChange = (index: number, value: string) => {
        if (value.length > 1) {
            // Handle paste
            const digits = value.replace(/\D/g, '').slice(0, 6).split('');
            const newOtp = [...otp];
            digits.forEach((digit, i) => {
                if (index + i < 6) {
                    newOtp[index + i] = digit;
                }
            });
            setOtp(newOtp);
            // Focus last filled input or next empty
            const lastIndex = Math.min(index + digits.length - 1, 5);
            document.getElementById(`otp-${lastIndex}`)?.focus();
        } else {
            const newOtp = [...otp];
            newOtp[index] = value.replace(/\D/g, '');
            setOtp(newOtp);
            // Auto-focus next input
            if (value && index < 5) {
                document.getElementById(`otp-${index + 1}`)?.focus();
            }
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus();
        }
    };

    const handleResendOtp = async () => {
        setLoading(true);
        setError(null);
        const { error } = await auth.signInWithEmailOtp(email);
        if (error) {
            setError(error.message);
        } else {
            setSuccess('New OTP sent!');
        }
        setLoading(false);
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <Link to="/" style={{
                        fontSize: 'var(--font-size-2xl)',
                        marginBottom: 'var(--space-4)',
                        display: 'block'
                    }}>
                        🌊
                    </Link>
                    <h1 className="auth-title">
                        {step === 'email' ? 'Welcome to RaftUp' : 'Enter OTP'}
                    </h1>
                    <p className="auth-subtitle">
                        {step === 'email'
                            ? 'Sign in or create an account with your email'
                            : `We sent a code to ${email}`
                        }
                    </p>
                </div>

                {error && (
                    <div className="toast toast-error" style={{
                        position: 'relative',
                        marginBottom: 'var(--space-4)',
                        animation: 'none'
                    }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div className="toast toast-success" style={{
                        position: 'relative',
                        marginBottom: 'var(--space-4)',
                        animation: 'none'
                    }}>
                        {success}
                    </div>
                )}

                {step === 'email' ? (
                    <form onSubmit={handleSendOtp}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="email">
                                Email Address
                            </label>
                            <input
                                id="email"
                                type="email"
                                className="form-input"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                autoFocus
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg"
                            style={{ width: '100%' }}
                            disabled={loading}
                        >
                            {loading ? 'Sending...' : 'Send OTP'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp}>
                        <div className="otp-container">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    id={`otp-${index}`}
                                    type="text"
                                    inputMode="numeric"
                                    className="otp-input"
                                    maxLength={6}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                    autoFocus={index === 0}
                                />
                            ))}
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg"
                            style={{ width: '100%', marginBottom: 'var(--space-4)' }}
                            disabled={loading}
                        >
                            {loading ? 'Verifying...' : 'Verify & Sign In'}
                        </button>

                        <div style={{ textAlign: 'center' }}>
                            <button
                                type="button"
                                onClick={handleResendOtp}
                                disabled={loading}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--primary-600)',
                                    cursor: 'pointer',
                                    fontSize: 'var(--font-size-sm)'
                                }}
                            >
                                Didn't receive code? Resend OTP
                            </button>
                        </div>

                        <div style={{
                            textAlign: 'center',
                            marginTop: 'var(--space-4)'
                        }}>
                            <button
                                type="button"
                                onClick={() => {
                                    setStep('email');
                                    setOtp(['', '', '', '', '', '']);
                                    setError(null);
                                    setSuccess(null);
                                }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--gray-500)',
                                    cursor: 'pointer',
                                    fontSize: 'var(--font-size-sm)'
                                }}
                            >
                                ← Change email
                            </button>
                        </div>
                    </form>
                )}

                <div style={{
                    marginTop: 'var(--space-8)',
                    textAlign: 'center',
                    paddingTop: 'var(--space-6)',
                    borderTop: '1px solid var(--gray-200)'
                }}>
                    <p style={{
                        fontSize: 'var(--font-size-sm)',
                        color: 'var(--gray-500)'
                    }}>
                        🧪 <strong>Demo Mode:</strong> Use code <code style={{
                            background: 'var(--gray-100)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontWeight: 600,
                            color: 'var(--primary-600)'
                        }}>123456</code> to test login
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
