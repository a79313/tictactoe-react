import './LoginForm.css';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // ✅ add

type Inputs = {
  password: string;
  username: string;
  confirmPassword: string;
};

function LoginForm() {
  const navigate = useNavigate();
  const { refresh } = useAuth(); // ✅ add

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Inputs>();

  const [isLogin, setIsLogin] = useState(true);

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    try {
      const endpoint = isLogin ? 'login' : 'register';

      const payload = {
        username: data.username,
        password: data.password,
      };

      const res = await axios.post(`http://localhost:3001/api/auth/${endpoint}`, payload, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      });

      // ✅ cookie is now set -> rehydrate /me -> Navbar flips to Logout immediately
      await refresh();

      // ✅ no need to pass user via state anymore
      navigate('/', { replace: true });
    } catch (err) {
      console.error('❌ Error:', err);
    }
  };

  return (
    <div className="form-container">
      <form className="form" onSubmit={handleSubmit(onSubmit)}>
        <input
          placeholder="username"
          className="form-input form-input-username"
          {...register('username', { required: true })}
        />

        <input
          type="password"
          placeholder="password"
          autoComplete="new-password"
          className="form-input"
          {...register('password', { required: true })}
        />

        {!isLogin && (
          <>
            <input
              type="password"
              placeholder="Confirm password"
              className="form-input"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: value => value === watch('password') || 'Passwords do not match',
              })}
            />
            {errors.confirmPassword && <p className="error-text">{errors.confirmPassword.message}</p>}
          </>
        )}

        <button className="form-button-submit" type="submit">
          {isLogin ? 'Login' : 'Register'}
        </button>

        <h1 className="form-text-options" onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? 'Register' : 'Login'}
        </h1>
      </form>
    </div>
  );
}

export default LoginForm;
