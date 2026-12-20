import { useContext } from "react";
import AuthContext from "./AuthContext";

const useAuth = () => {
  const context = useContext(AuthContext);
  if(context == undefined){
    throw new Error("Contexto sin proveedor");
  }
  return context
};

export default useAuth;