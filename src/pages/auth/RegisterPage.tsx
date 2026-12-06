import { useEffect, useState, type JSX, type SubmitEvent } from "react";
import type { RegisterFormData } from "../../types/auth.types";
import { Cake, Lock, Mail, People, User } from "@/assets/icons";
import Button from "@/components/UI/Button";
import { Link, useNavigate } from "react-router-dom";

const FormInput = ({
  label,
  type,
  placeholder,
  name,
  id,
  icon,
  required,
  onChange,
}: {
  label: string;
  type: string;
  placeholder: string;
  name: string;
  id: string;
  icon?: JSX.Element;
  required?: boolean;
  onChange?: (e: any) => void;
}) => {
  return (
    <div className="flex flex-col w-full">
      <label htmlFor={id} className="font-semibold my-2 text-[13px]">
        {label}
      </label>
      <div className="flex items-center gap-3 border border-[#d3d7e0] rounded-lg px-4 py-3 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20 transition">
        {icon}
        <input
          required={required}
          onChange={onChange}
          type={type}
          id={id}
          name={name}
          placeholder={placeholder}
          autoComplete={type == "email" ? "email" : "current-password"}
          className="focus:outline-0 w-full"
        />
      </div>
    </div>
  );
};

const initialFormData: RegisterFormData = {
  fullName: "",
  birthDate: "",
  email: "",
  gender: "",
  password: "",
  confirmPassword: "",
};

const Form = () => {
  const [formData, setFormData] = useState<RegisterFormData>(initialFormData);

  const handleChange = <K extends keyof RegisterFormData>(
    field: K,
    value: RegisterFormData[K],
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const navigate = useNavigate();

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.password === formData.confirmPassword) {
      navigate("/dashboard");
    }
  };

  return (
    <form
      onSubmit={(e) => handleSubmit(e)}
      className="bg-[#fdfefe] p-2 shadow-lg flex flex-col items-center min-h-full max-h-max py-7 px-10 lg:w-2/3"
    >
      <h1 className="text-xl lg:text-2xl font-bold text-center">
        Crea tu cuenta
      </h1>
      <p className="text-[#78787e] mb-5 text-center">
        Empieza a administrar tus finanzas hoy mismo
      </p>
      <FormInput
        required
        label="Nombre completo"
        type="text"
        icon={<User className="size-7" color="#8e96a5" />}
        placeholder="Juan Pérez"
        name="fullName"
        id="fullName"
        onChange={(e) => handleChange("fullName", e.target.value)}
      />
      <FormInput
        required
        label="Fecha de nacimiento"
        type="date"
        icon={<Cake className="size-7" color="#8e96a5" />}
        placeholder="Selecciona tu fecha"
        name="birthDate"
        id="birthDate"
        onChange={(e) => handleChange("birthDate", e.target.value)}
      />
      <FormInput
        required
        label="Correo electrónico"
        type="email"
        placeholder="tucorreo@gmail.com"
        name="email"
        id="email"
        icon={<Mail className="size-7" color="#8e96a5" />}
        onChange={(e) => handleChange("email", e.target.value)}
      />
      <FormInput
        required
        label="Contraseña"
        type="password"
        placeholder="******"
        name="password"
        id="password"
        icon={<Lock className="size-7" color="#8e96a5" />}
        onChange={(e) => handleChange("password", e.target.value)}
      />
      <FormInput
        required
        label="Confirmar contraseña"
        type="password"
        placeholder="******"
        name="confirmPassword"
        id="confirmPassword"
        icon={<Lock className="size-7" color="#8e96a5" />}
        onChange={(e) => handleChange("confirmPassword", e.target.value)}
      />
      {formData.confirmPassword && formData.password !== formData.confirmPassword && (
        <p className="text-red-500 text-sm mt-2">
          Las contraseñas no coinciden.
        </p>
      )}
      <div className="flex flex-col w-full">
        <label htmlFor="gender" className="font-semibold my-2 text-[13px]">
          Género
        </label>
        <div className="flex items-center justify-start gap-3 border border-[#d3d7e0] rounded-lg px-4 py-3 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/20 transition">
          <People className="size-7" color="#8e96a5" />
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={(e) =>
              handleChange(
                "gender",
                e.target.value as RegisterFormData["gender"],
              )
            }
            className="w-full focus:outline-0 bg-transparent cursor-pointer"
          >
            <option value="" disabled>
              Selecciona tu género
            </option>
            <option value="male">Masculino</option>
            <option value="female">Femenino</option>
            <option value="other">Otro</option>
          </select>
        </div>
      </div>
      <Button type="form" text="Crear cuenta" className="mt-5 w-full " />
      <p className="text-center text-sm mt-3">
        ¿Ya tienes una cuenta?
        <Link to="/login" target="_blank" className="text-[#3c7af5] ml-1">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
};

function RegisterPage() {
  useEffect(() => {
    document.title = "CreditPlanet | Registrarse";
  });

  return (
    <main className="bg-[#edf4fc] py-5 flex items-center justify-center">
      <img
        src="../../../public/promo.svg"
        alt="asd"
        className="w-1/2 h-screen lg:block hidden relative -top-10"
      />
      <section className="lg:w-2/3 md:w-1/2 w-4/5 h-4/5 lg:flex justify-center">
        <Form />
      </section>
    </main>
  );
}

export default RegisterPage;
