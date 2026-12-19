import type { FC } from 'react';
import { Header } from '../widgets/header';
import { Routes, Route } from 'react-router';
import { LoginPage } from '../pages/login';
import { MainPage } from '../pages/main';
import { BoardPage } from '../pages/board';
import { NotFoundPage } from '../pages/not-found';
import { RegisterPage } from '../pages/register';
import { RequireAuth } from './RequireAuth';

export const App: FC = () => {
  return (
    <div className='flex min-h-screen flex-col bg-slate-50'>
      <Header />

      <main className='mx-auto w-full max-w-5xl flex-1 px-4 py-8'>
        <Routes>
          <Route element={<RequireAuth />}>
            <Route index element={<MainPage />} />
            <Route path='boards/:boardId' element={<BoardPage />} />
          </Route>

          <Route path='login' element={<LoginPage />} />
          <Route path='register' element={<RegisterPage />} />
          <Route path='*' element={<NotFoundPage />} />
        </Routes>
      </main>
      <footer className='border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500'>
        © 2026 Учебный проект
      </footer>
    </div>
  );
};
