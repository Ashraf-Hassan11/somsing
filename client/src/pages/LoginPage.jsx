import React from "react";
import { Link } from "react-router-dom";
import LoginForm from "../components/LoginForm";

const LoginPage = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 px-4">
    <div className="w-full max-w-md">
      <Link to="/" className="text-4xl font-bold text-teal-500 mb-8 block text-center">
        SomSign
      </Link>
      <div className="bg-white p-8 rounded-2xl shadow-lg border-stone-200 border">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-stone-800">Welcome Back</h1>
          <p className="text-stone-600 mt-2">Log in to continue your learning journey.</p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-stone-600 mt-8">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-teal-500 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  </div>
);

export default LoginPage;