"use client";
import type { ReactNode } from "react";
import { Checkbox } from "@/lib/components/ui/checkbox";
import { Input } from "@/lib/components/ui/input";
import { Label } from "@/lib/components/ui/label";
import { TextField } from "@/lib/components/ui/text-field";
import type { LeadContact } from "@/lib/course";

export const emptyContact: LeadContact = {
  name: "",
  email: "",
  phone: "",
  consent: false,
};

/** 무료 신청과 대기 신청이 함께 쓰는 연락처 칸. 형식은 서버가 확인한다. */
export function ContactFields({
  value,
  onChange,
  consent = "안내 메일과 문자 수신에 동의합니다.",
}: {
  value: LeadContact;
  onChange(value: LeadContact): void;
  consent?: ReactNode;
}) {
  const set = (patch: Partial<LeadContact>) => onChange({ ...value, ...patch });
  return (
    <div className="grid max-w-xl gap-5">
      <TextField label="이름" required>
        <Input
          value={value.name}
          onChange={(event) => set({ name: event.target.value })}
          autoComplete="name"
        />
      </TextField>
      <TextField label="이메일" required>
        <Input
          type="email"
          value={value.email}
          onChange={(event) => set({ email: event.target.value })}
          autoComplete="email"
        />
      </TextField>
      <TextField label="연락처">
        <Input
          type="tel"
          value={value.phone}
          onChange={(event) => set({ phone: event.target.value })}
          placeholder="010-0000-0000"
          autoComplete="tel"
        />
      </TextField>
      <Label className="min-h-11 items-center font-normal">
        <Checkbox
          checked={value.consent}
          onCheckedChange={(checked) => set({ consent: checked })}
        />
        {consent}
      </Label>
    </div>
  );
}
