import React from "react";
import { Link } from "react-router-dom";
import RegisterForm from "../components/RegisterForm";

const RegisterPage = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 px-4">
    <div className="w-full max-w-md">
      <Link to="/" className="text-4xl font-bold text-teal-500 mb-8 block text-center">
        SomSign
      </Link>
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-stone-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-stone-800">Create your Account</h1>
          <p className="text-stone-600 mt-2">Join the community to start learning.</p>
        </div>
        <RegisterForm />
        <p className="text-center text-sm text-stone-600 mt-8">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-teal-500 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  </div>
);

export default RegisterPage;