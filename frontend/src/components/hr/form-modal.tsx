"use client";

import { Button } from "@/components/tailgrids/core/button";
import {
  Dialog,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/tailgrids/core/dialog";
import { Backdrop } from "@/components/tailgrids/core/overlay";
import { cn } from "@/utils/cn";
import React from "react";

interface FormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export function FormModal({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  maxWidthClass = "max-w-2xl",
}: FormModalProps) {
  return (
    <Backdrop isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
      <Dialog className={cn("max-h-[90vh] overflow-y-auto", maxWidthClass)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogBody className="py-4">{children}</DialogBody>
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </Dialog>
    </Backdrop>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: "danger" | "primary" | "success";
  isPending?: boolean;
  onConfirm: () => void;
}

export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  confirmLabel = "Konfirmasi",
  variant = "danger",
  isPending = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Backdrop isOpen={isOpen} onOpenChange={onOpenChange} isDismissable>
      <Dialog className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button appearance="outline" onPress={() => onOpenChange(false)} isDisabled={isPending}>
            Batal
          </Button>
          <Button variant={variant} onPress={onConfirm} isDisabled={isPending}>
            {isPending ? "Memproses..." : confirmLabel}
          </Button>
        </DialogFooter>
      </Dialog>
    </Backdrop>
  );
}
