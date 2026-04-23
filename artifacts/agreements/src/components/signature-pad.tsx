import React, { useRef, useImperativeHandle, forwardRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui/button";

export interface SignaturePadRef {
  isEmpty: () => boolean;
  clear: () => void;
  toDataURL: () => string;
}

interface SignaturePadProps {
  onEnd?: () => void;
}

export const SignaturePad = forwardRef<SignaturePadRef, SignaturePadProps>(
  ({ onEnd }, ref) => {
    const padRef = useRef<SignatureCanvas>(null);

    useImperativeHandle(ref, () => ({
      isEmpty: () => {
        return padRef.current?.isEmpty() ?? true;
      },
      clear: () => {
        padRef.current?.clear();
      },
      toDataURL: () => {
        return padRef.current?.getTrimmedCanvas().toDataURL("image/png") ?? "";
      },
    }));

    return (
      <div className="space-y-2">
        <div className="border-2 border-dashed border-border rounded-md overflow-hidden bg-white/50 dark:bg-black/20">
          <SignatureCanvas
            ref={padRef}
            canvasProps={{
              className: "w-full h-48 cursor-crosshair",
            }}
            onEnd={onEnd}
            penColor="currentColor"
            backgroundColor="transparent"
          />
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => padRef.current?.clear()}
          >
            Clear signature
          </Button>
        </div>
      </div>
    );
  }
);

SignaturePad.displayName = "SignaturePad";
