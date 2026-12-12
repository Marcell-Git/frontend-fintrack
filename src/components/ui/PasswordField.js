"use client";

import { useState } from "react";
import { EyeIcon } from "./icons";
import Field from "./Field";

export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);

  return (
    <Field
      {...props}
      type={visible ? "text" : "password"}
      right={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-muted"
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        >
          <EyeIcon off={visible} />
        </button>
      }
    />
  );
}
