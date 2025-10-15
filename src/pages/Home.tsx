import { type FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
const Home: FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  // Calculator state
  const [leftOperand, setLeftOperand] = useState<string>('');
  const [rightOperand, setRightOperand] = useState<string>('');
  const [result, setResult] = useState<string>('');

  useEffect(() => {
    // Check for current session
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error getting session:', error.message);
        navigate('/login');
        return;
      }
      
      if (!data.session) {
        // No active session, redirect to login
        navigate('/login');
        return;
      }
      
      setLoading(false);
    };
    
    checkSession();
    
    // Set up auth state listener
    const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        navigate('/login');
      }
    });
    
    return () => {
      // Clean up the subscription
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error.message);
        return;
      }
      navigate('/login');
    } catch (err) {
      console.error('Unexpected error during logout:', err);
    }
  };

  // Calculator helpers
  const parseNumber = (value: string): number => {
    const parsed = Number(value.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : NaN;
  };

  const calculate = (op: '+' | '-' | '*' | '/') => {
    const a = parseNumber(leftOperand);
    const b = parseNumber(rightOperand);

    if (Number.isNaN(a) || Number.isNaN(b)) {
      setResult('Please enter valid numbers');
      return;
    }

    if (op === '/' && b === 0) {
      setResult('Cannot divide by zero');
      return;
    }

    let value: number;
    switch (op) {
      case '+':
        value = a + b; break;
      case '-':
        value = a - b; break;
      case '*':
        value = a * b; break;
      case '/':
        value = a / b; break;
      default:
        value = NaN;
    }
    setResult(String(value));
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      {/* Simple Calculator Only */}
      <h1 style={{ fontSize: '1.8rem', marginBottom: '1rem', textAlign: 'center' }}>Calculator</h1>
      <div className="container">
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <input
            type="text"
            inputMode="decimal"
            placeholder="First number"
            value={leftOperand}
            onChange={(e) => setLeftOperand(e.target.value)}
          />
          <input
            type="text"
            inputMode="decimal"
            placeholder="Second number"
            value={rightOperand}
            onChange={(e) => setRightOperand(e.target.value)}
          />

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => calculate('+')}>Sumar (+)</button>
            <button type="button" onClick={() => calculate('-')}>Restar (-)</button>
            <button type="button" onClick={() => calculate('*')}>Multiplicar (×)</button>
            <button type="button" onClick={() => calculate('/')}>Dividir (÷)</button>
          </div>

          {result !== '' && (
            <input
              type="text"
              readOnly
              value={`Resultado: ${result}`}
              style={{
                backgroundColor: '#ffffff',
                color: '#333',
                border: '1px solid #ddd',
                borderRadius: 4,
                padding: '0.75rem'
              }}
            />
          )}
        </div>
        <button onClick={handleLogout} style={{ marginTop: '1rem' }}>Logout</button>
      </div>
    </div>
  );
};

export default Home; 