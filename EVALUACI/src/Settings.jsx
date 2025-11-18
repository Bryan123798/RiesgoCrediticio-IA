import React from "react";
import UserForm from "../components/UserForm";

const Settings = () => {
  return (
    <div style={styles.page}>

      <UserForm />
    </div>
  );
};

const styles = {
  page: {
    padding: "40px",
    backgroundColor: "#f3f3f3",
    minHeight: "100vh",
  },
};

export default Settings;