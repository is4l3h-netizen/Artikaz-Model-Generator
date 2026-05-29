import { createContext, useContext, useState, ReactNode } from "react";
import { GeneratedForm } from "@workspace/api-client-react";

interface FormContextType {
  generatedForm: GeneratedForm | null;
  setGeneratedForm: (form: GeneratedForm | null) => void;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

export function FormProvider({ children }: { children: ReactNode }) {
  const [generatedForm, setGeneratedForm] = useState<GeneratedForm | null>(null);

  return (
    <FormContext.Provider value={{ generatedForm, setGeneratedForm }}>
      {children}
    </FormContext.Provider>
  );
}

export function useFormContext() {
  const context = useContext(FormContext);
  if (context === undefined) {
    throw new Error("useFormContext must be used within a FormProvider");
  }
  return context;
}
