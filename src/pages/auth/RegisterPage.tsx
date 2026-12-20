import { useEffect, useState, type SubmitEvent } from "react";
import type { RegisterFormData } from "@/types/auth.types";
import { Cake, Lock, Mail, People, User } from "@icons";
import { Button, FormInput, FormSelect } from "@/components/ui";
import { PATHS } from "@/routes/paths";
import { Link, useNavigate } from "react-router-dom";

const initialFormData: RegisterFormData = {
  fullName: "",
  birthDate: "",
  email: "",
  gender: "",
  password: "",
  confirmPassword: ""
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

  const passwordsMismatch = formData.password !== formData.confirmPassword;

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (passwordsMismatch) {
      return;
    }
    navigate(PATHS.dashboard.root);
  };

  return (
    <form
      onSubmit={(e) => handleSubmit(e)}
      className="bg-surface p-2 shadow-lg flex flex-col items-center min-h-full max-h-max py-7 px-4 sm:px-10 lg:w-2/3"
    >
      <h1 className="text-xl lg:text-2xl font-bold text-center">
        Crea tu cuenta
      </h1>
      <p className="text-muted mb-5 text-center">
        Empieza a administrar tus finanzas hoy mismo
      </p>
      <FormInput
        required
        label="Nombre completo"
        type="text"
        icon={<User className="size-7" color="var(--color-muted)" />}
        placeholder="Juan Pérez"
        name="fullName"
        autoComplete="name"
        id="fullName"
        onChange={(e) => handleChange("fullName", e.target.value)}
      />
      <FormInput
        required
        label="Fecha de nacimiento"
        type="date"
        icon={<Cake className="size-7" color="var(--color-muted)" />}
        placeholder="Selecciona tu fecha"
        name="birthDate"
        autoComplete="bday-day"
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
        icon={<Mail className="size-7" color="var(--color-muted)" />}
        onChange={(e) => handleChange("email", e.target.value)}
      />
      <FormInput
        required
        label="Contraseña"
        type="password"
        placeholder="******"
        name="password"
        id="password"
        icon={<Lock className="size-7" color="var(--color-muted)" />}
        onChange={(e) => handleChange("password", e.target.value)}
      />
      <FormInput
        required
        label="Confirmar contraseña"
        type="password"
        placeholder="******"
        name="confirmPassword"
        id="confirmPassword"
        icon={<Lock className="size-7" color="var(--color-muted)" />}
        onChange={(e) => handleChange("confirmPassword", e.target.value)}
      />
      {formData.confirmPassword && passwordsMismatch && (
        <p role="alert" className="text-action-danger text-sm mt-2">
          Las contraseñas no coinciden.
        </p>
      )}
      <FormSelect
        label="Género"
        id="gender"
        name="gender"
        icon={<People className="size-7" color="var(--color-muted)" />}
        value={formData.gender}
        onChange={(e) =>
          handleChange("gender", e.target.value as RegisterFormData["gender"])
        }
      >
        <option value="" disabled>
          Selecciona tu género
        </option>

        <option value="male">Masculino</option>
        <option value="female">Femenino</option>
        <option value="other">Otro</option>
      </FormSelect>
      <Button variant="form" type="submit" className="mt-5 w-full" disabled={passwordsMismatch}>
        Crear cuenta
      </Button>
      <p className="text-center text-sm mt-3">
        ¿Ya tienes una cuenta?
        <Link to={PATHS.login} target="_blank" className="text-primary ml-1">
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
    <main className="bg-primary-soft py-5 flex items-center justify-center">
      <img
        src="/promo.svg"
        alt=""
        className="w-1/2 h-screen lg:block hidden relative -top-10"
      />
      <section className="lg:w-2/3 md:w-1/2 w-[92%] sm:w-4/5 min-w-0 lg:flex justify-center">
        <Form />
      </section>
    </main>
  );
}

export default RegisterPage;
