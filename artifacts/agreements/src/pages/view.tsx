import { useParams, Link } from "wouter";
import { useGetAgreementByToken, getGetAgreementByTokenQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, CheckCircle2, Download, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function View() {
  const { shareToken } = useParams<{ shareToken: string }>();

  const { data: agreement, isLoading, error } = useGetAgreementByToken(shareToken || "", {
    query: {
      queryKey: getGetAgreementByTokenQueryKey(shareToken || ""),
      enabled: !!shareToken,
    },
  });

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

  const isSigned = agreement.status === "fully_signed";

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold font-serif">Agreement Record</h1>
              {isSigned ? (
                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Fully Signed
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-secondary/10 text-secondary-foreground border-secondary/20">
                  Pending Contractor Signature
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">Reference ID: {agreement.id.slice(0, 8)}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            {!isSigned && (
              <Link href={`/agreements/${shareToken}/sent`}>
                <Button variant="secondary">Share Link</Button>
              </Link>
            )}
            <Link href="/">
              <Button variant="ghost">Dashboard</Button>
            </Link>
          </div>
        </div>

        <div className="bg-white dark:bg-card border border-border shadow-sm rounded-lg overflow-hidden mb-12 print:shadow-none print:border-none">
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
                  <div className="border-b-2 border-primary pb-2 mb-2 h-24 flex items-end">
                    <img 
                      src={agreement.homeownerSignature} 
                      alt="Homeowner signature" 
                      className="max-h-full max-w-full"
                    />
                  </div>
                  <p className="font-medium">{agreement.homeownerName}</p>
                  <p className="text-sm text-muted-foreground">Signed on {format(new Date(agreement.homeownerSignedAt), "MMM d, yyyy")}</p>
                </div>

                <div>
                  <p className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-4">Contractor</p>
                  <div className="border-b-2 border-primary pb-2 mb-2 h-24 flex items-end">
                    {agreement.contractorSignature ? (
                      <img 
                        src={agreement.contractorSignature} 
                        alt="Contractor signature" 
                        className="max-h-full max-w-full"
                      />
                    ) : (
                      <span className="text-muted-foreground italic mb-2">Pending signature...</span>
                    )}
                  </div>
                  <p className="font-medium">{agreement.contractorName}</p>
                  {agreement.contractorSignedAt && (
                    <p className="text-sm text-muted-foreground">Signed on {format(new Date(agreement.contractorSignedAt), "MMM d, yyyy")}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
