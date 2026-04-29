import { useParams } from "wouter";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Copy, Eye, Send } from "lucide-react";
import { Link } from "wouter";
import { useGetAgreementByToken, getGetAgreementByTokenQueryKey } from "@workspace/api-client-react";

export default function Sent() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const { toast } = useToast();
  
  const { data: agreement, isLoading } = useGetAgreementByToken(shareToken || "", {
    query: {
      queryKey: getGetAgreementByTokenQueryKey(shareToken || ""),
      enabled: !!shareToken,
    },
  });

  const signLink = `${window.location.origin}/sign/${shareToken}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(signLink);
      toast({
        title: "Link copied!",
        description: "You can paste it in a text message or email.",
      });
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy the link manually.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 flex justify-center">
          <div className="animate-pulse w-full max-w-md h-64 bg-card/50 rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!agreement) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Agreement not found</h1>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-16 max-w-lg">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold font-serif mb-2">Agreement created!</h1>
          <p className="text-muted-foreground text-lg">
            Your draft is signed and ready for {agreement.contractorName}.
          </p>
        </div>

        <Card className="mb-8 border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Send className="w-5 h-5 text-primary" />
              Next step: Send to contractor
            </CardTitle>
            <CardDescription>
              We've emailed a copy to {agreement.contractorEmail}, but you can also share this link directly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md border border-border/50">
              <code className="text-sm flex-1 truncate">{signLink}</code>
              <Button variant="secondary" size="sm" onClick={copyLink} className="shrink-0">
                <Copy className="w-4 h-4 mr-2" />
                Copy link
              </Button>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-4 pt-2">
            <Link href={`/view/${shareToken}`} className="w-full">
              <Button variant="outline" className="w-full">
                <Eye className="w-4 h-4 mr-2" />
                View Agreement
              </Button>
            </Link>
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Return to dashboard
            </Link>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
}
