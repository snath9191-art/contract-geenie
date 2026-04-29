import { useRef, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetAgreementByToken, useSignAgreement, getGetAgreementStatsQueryKey, getListAgreementsQueryKey, getGetAgreementByTokenQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SignaturePad, SignaturePadRef } from "@/components/signature-pad";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle, FileSignature } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function Sign() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const signatureRef = useRef<SignaturePadRef>(null);
  const [signatureError, setSignatureError] = useState(false);

  const { data: agreement, isLoading, error } = useGetAgreementByToken(shareToken || "", {
    query: {
      queryKey: getGetAgreementByTokenQueryKey(shareToken || ""),
      enabled: !!shareToken,
    },
  });

  const signAgreement = useSignAgreement();

  const handleSign = () => {
    if (signatureRef.current?.isEmpty()) {
      setSignatureError(true);
      toast({
        title: "Signature required",
        description: "Please sign the agreement before submitting.",
        variant: "destructive",
      });
      return;
    }
    setSignatureError(false);

    const contractorSignature = signatureRef.current?.toDataURL() || "";

    signAgreement.mutate(
      {
        shareToken: shareToken!,
        data: { contractorSignature },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAgreementsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAgreementStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAgreementByTokenQueryKey(shareToken!) });
          toast({
            title: "Agreement signed!",
            description: "A copy has been emailed to both parties.",
          });
          setLocation(`/view/${shareToken}`);
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to sign agreement. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12 flex justify-center items-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error || !agreement) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Agreement not found</h1>
          <p className="text-muted-foreground">This link may be invalid or expired.</p>
        </div>
      </Layout>
    );
  }

  if (agreement.status === "fully_signed") {
    // Redirect to view if already signed
    setLocation(`/view/${shareToken}`);
    return null;
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-serif mb-2">Sign Agreement</h1>
          <p className="text-muted-foreground">Please review the details below and provide your signature to bind the agreement.</p>
        </div>

        <div className="bg-white dark:bg-card border border-border shadow-sm rounded-lg overflow-hidden mb-8">
          <div className="p-8 md:p-12">
            {/* Document Header */}
            <div className="text-center border-b border-border pb-8 mb-8">
              <h2 className="text-2xl font-serif font-bold uppercase tracking-wide">{agreement.title}</h2>
              <p className="text-muted-foreground mt-2">
                Agreement generated on {format(new Date(agreement.createdAt), "MMMM d, yyyy")}
              </p>
            </div>

            {/* Document Body */}
            <div className="space-y-8 text-foreground/90">
              <section>
                <h3 className="font-semibold text-lg border-b border-border/50 pb-2 mb-4">1. The Parties</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-1">Homeowner</p>
                    <p className="font-medium text-lg">{agreement.homeownerName}</p>
                    <p>{agreement.homeownerEmail}</p>
                  </div>
                  <div>
                    <p className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-1">Contractor</p>
                    <p className="font-medium text-lg">{agreement.contractorName}</p>
                    <p>{agreement.contractorEmail}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="font-semibold text-lg border-b border-border/50 pb-2 mb-4">2. The Property</h3>
                <p>{agreement.propertyAddress}</p>
              </section>

              <section>
                <h3 className="font-semibold text-lg border-b border-border/50 pb-2 mb-4">3. Scope of Work</h3>
                <p className="whitespace-pre-wrap">{agreement.projectDescription}</p>
              </section>

              <section>
                <h3 className="font-semibold text-lg border-b border-border/50 pb-2 mb-4">4. Timeline & Compensation</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <p className="text-muted-foreground text-sm">Start Date</p>
                    <p className="font-medium">{format(new Date(agreement.startDate), "MMMM d, yyyy")}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">End Date</p>
                    <p className="font-medium">{format(new Date(agreement.endDate), "MMMM d, yyyy")}</p>
                  </div>
                </div>
                <div className="mb-4">
                  <p className="text-muted-foreground text-sm">Total Amount</p>
                  <p className="font-medium text-xl">{formatCurrency(agreement.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm mb-1">Payment Terms</p>
                  <p className="whitespace-pre-wrap">{agreement.paymentTerms}</p>
                </div>
              </section>
            </div>

            {/* Signatures */}
            <div className="mt-12 pt-8 border-t border-border">
              <h3 className="font-semibold text-lg mb-6">Signatures</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div>
                  <p className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-4">Homeowner</p>
                  <div className="border-b-2 border-primary pb-2 mb-2 h-32 flex items-end">
                    <img 
                      src={agreement.homeownerSignature} 
                      alt="Homeowner signature" 
                      className="max-h-full max-w-full"
                    />
                  </div>
                  <p className="font-medium">{agreement.homeownerName}</p>
                  <p className="text-sm text-muted-foreground">Signed on {format(new Date(agreement.homeownerSignedAt), "MMM d, yyyy")}</p>
                </div>

                <div className="relative">
                  <p className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-4 text-primary">Contractor (You)</p>
                  <div className={`border-b-2 ${signatureError ? 'border-destructive' : 'border-primary'} pb-2 mb-2 min-h-32`}>
                    <SignaturePad ref={signatureRef} onEnd={() => setSignatureError(false)} />
                  </div>
                  <p className="font-medium">{agreement.contractorName}</p>
                  {signatureError && (
                    <p className="text-sm font-medium text-destructive mt-1 absolute -bottom-6">Please provide your signature</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 pb-12">
          <Button 
            size="lg" 
            onClick={handleSign} 
            disabled={signAgreement.isPending}
            className="w-full md:w-auto md:px-12"
          >
            {signAgreement.isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Binding Agreement...
              </>
            ) : (
              <>
                <FileSignature className="mr-2 h-5 w-5" />
                Sign & Bind Agreement
              </>
            )}
          </Button>
        </div>
      </div>
    </Layout>
  );
}
