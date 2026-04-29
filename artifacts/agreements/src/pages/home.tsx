import { useListAgreements, useGetAgreementStats } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Layout } from "@/components/layout";
import { FileSignature, Plus, ArrowRight, Clock, CheckCircle2, ClipboardSignature } from "lucide-react";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetAgreementStats();
  const { data: agreements, isLoading: listLoading } = useListAgreements();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex flex-col md:flex-row gap-8 items-start justify-between mb-12">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4 font-serif">
              Real agreements,<br />done in five minutes.
            </h1>
            <p className="text-xl text-muted-foreground">
              Generate a sturdy, professional contractor agreement and get it signed without the lawyers or DocuSign overhead.
            </p>
          </div>
          <div className="shrink-0 pt-2">
            <Link href="/new" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-12 px-8 py-2">
              <Plus className="w-5 h-5" />
              New Agreement
            </Link>
          </div>
        </div>

        {statsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="bg-card/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground bg-muted h-4 w-20 rounded" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold bg-muted h-8 w-16 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Agreements</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Signatures</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-secondary">{stats.pending}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Fully Signed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.signed}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
          <FileSignature className="w-6 h-6 text-primary" />
          Recent Agreements
        </h2>

        {listLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-card/50 h-24" />
            ))}
          </div>
        ) : agreements?.length === 0 ? (
          <Card className="border-dashed bg-card/50 text-center py-16">
            <CardContent>
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <ClipboardSignature className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-medium mb-2">No agreements yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Start by creating your first agreement. It only takes a few minutes to fill out the details and send it to your contractor.
              </p>
              <Link href="/new" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-6 py-2">
                Create First Agreement
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {agreements?.map((agreement) => (
              <Link key={agreement.id} href={agreement.status === "fully_signed" ? `/view/${agreement.shareToken}` : `/agreements/${agreement.shareToken}/sent`} className="block group">
                <Card className="transition-all hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5 duration-200">
                  <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{agreement.title}</h3>
                        {agreement.status === "fully_signed" ? (
                          <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200 gap-1 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800">
                            <CheckCircle2 className="w-3 h-3" /> Signed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-secondary/10 text-secondary-foreground hover:bg-secondary/10 border-secondary/20 gap-1">
                            <Clock className="w-3 h-3" /> Pending
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {agreement.homeownerName} & {agreement.contractorName}
                      </p>
                    </div>
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 md:gap-1">
                      <div className="font-medium">{formatCurrency(agreement.totalAmount)}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        {format(new Date(agreement.createdAt), "MMM d, yyyy")}
                        <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-primary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
