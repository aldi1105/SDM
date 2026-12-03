"use client";

import { Input } from "@/components/tailgrids/core/input";
import { cn } from "@/utils/cn";
import React from "react";

interface FieldWrapperProps {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

export function FieldWrapper({ label, required, error, className, children }: FieldWrapperProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label className="text-xs font-medium text-text-primary">
        {label}
        {required && <span className="ml-0.5 text-error-500">*</span>}
      </label>
      {children}
      {error && <span className="text-xs text-error-500">{error}</span>}
    </div>
  );
}

export function TextInputField({
  label,
  required,
  error,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "className"> & {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
}) {
  return (
    <FieldWrapper label={label} required={required} error={error} className={className}>
      <Input state={error ? "error" : "default"} className="w-full py-2 text-sm" {...props} />
    </FieldWrapper>
  );
}

export function SelectInputField({
  label,
  required,
  error,
  className,
  children,
  ...props
}: React.ComponentProps<"select"> & { label: string; required?: boolean; error?: string }) {
  return (
    <FieldWrapper label={label} required={required} error={error} className={className}>
      <select
        className="w-full rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-sm text-title-50 outline-none focus:border-input-primary-focus-border focus:ring-4 focus:ring-input-primary-focus-border/20"
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  );
}

export function TextAreaField({
  label,
  required,
  error,
  className,
  ...props
}: React.ComponentProps<"textarea"> & { label: string; required?: boolean; error?: string }) {
  return (
    <FieldWrapper label={label} required={required} error={error} className={className}>
      <textarea
        rows={3}
        className="w-full rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-sm text-title-50 outline-none focus:border-input-primary-focus-border focus:ring-4 focus:ring-input-primary-focus-border/20"
        {...props}
      />
    </FieldWrapper>
  );
}
