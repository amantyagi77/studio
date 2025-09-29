import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import TaskManager from "@/components/task-manager/task-manager";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";
import { AuthProvider } from "@/components/auth-provider";
import { FirebaseProvider } from "@/components/firebase-provider";

export default function Home() {
  return (
    <FirebaseProvider>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-background">
          <Header />
          <main className="flex-1">
            <section className="relative w-full py-20 md:py-32 lg:py-40">
              <div className="container mx-auto px-4 md:px-6 text-center">
                <div className="max-w-3xl mx-auto">
                  <h1 className="text-4xl font-headline font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
                    TaskWise AI
                  </h1>
                  <p className="mt-6 text-lg leading-8 text-muted-foreground">
                    The intelligent task manager that helps you break down complex
                    projects into simple, actionable steps.
                  </p>
                  <div className="mt-10 flex items-center justify-center gap-x-6">
                    <Button size="lg">Get Started Free</Button>
                    <a href="#demo">
                      <Button size="lg" variant="outline">
                        See it in action <ArrowDown className="ml-2 h-5 w-5" />
                      </Button>
                    </a>
                  </div>
                </div>
              </div>
            </section>

            <section id="demo" className="w-full pb-12 md:pb-24 lg:pb-32">
              <div className="container mx-auto px-4 md:px-6">
                <TaskManager />
              </div>
            </section>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </FirebaseProvider>
  );
}
