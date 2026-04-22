import Link from 'next/link';
import {
  Activity,
  Brain,
  BarChart3,
  Microscope,
  Users,
  Shield,
  Zap,
  Target,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const features = [
  {
    icon: Brain,
    title: 'Ensemble ML Prediction',
    description:
      'Combines Random Forest, XGBoost, and Neural Networks for robust sepsis risk assessment with 94% accuracy.',
  },
  {
    icon: Microscope,
    title: 'SHAP Explainability',
    description:
      'Transparent AI decisions with feature-level SHAP explanations showing exactly why each prediction was made.',
  },
  {
    icon: Users,
    title: 'Patient Phenotyping',
    description:
      'K-Means clustering identifies 3 distinct sepsis phenotypes for personalized treatment recommendations.',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description:
      'Interactive dashboard with 7+ visualization types for monitoring patient cohorts and trends.',
  },
  {
    icon: Shield,
    title: 'Clinical Validation',
    description:
      'Trained on PhysioNet Challenge 2019 data with rigorous validation protocols.',
  },
  {
    icon: Zap,
    title: 'Instant Results',
    description:
      'Get predictions in milliseconds with automatic case saving for clinical review.',
  },
];

const stats = [
  { value: '94%', label: 'Prediction Accuracy' },
  { value: '10', label: 'Clinical Features' },
  { value: '3', label: 'ML Models' },
  { value: '<100ms', label: 'Response Time' },
];

const clinicalFeatures = [
  'Heart Rate (HR)',
  'Mean Arterial Pressure (MAP)',
  'Oxygen Saturation (O2Sat)',
  'Respiratory Rate',
  'Lactate Level',
  'Temperature',
  'Systolic/Diastolic BP',
  'Age & ICU Length of Stay',
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32">
        {/* Background grid */}
        <div className="absolute inset-0 grid-pattern opacity-50" />
        
        {/* Gradient orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">AI-Powered Clinical Decision Support</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6">
              <span className="text-balance">Early Sepsis Detection</span>
              <br />
              <span className="gradient-text text-balance">Powered by Machine Learning</span>
            </h1>

            <p className="mx-auto max-w-2xl text-lg sm:text-xl text-muted-foreground mb-10 text-pretty">
              SepsisPred combines ensemble machine learning with explainable AI to help clinicians
              identify sepsis risk early, understand predictions, and personalize patient care.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg" className="h-12 px-8 text-base glow-teal">
                <Link href="/predict">
                  <Target className="mr-2 h-5 w-5" />
                  Start Prediction
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-8 text-base">
                <Link href="/dashboard">
                  <BarChart3 className="mr-2 h-5 w-5" />
                  View Dashboard
                </Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="glass-card rounded-xl p-6 text-center">
                <div className="text-3xl sm:text-4xl font-bold gradient-text">{stat.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Comprehensive <span className="gradient-text">Sepsis Analysis</span>
            </h2>
            <p className="max-w-2xl mx-auto text-muted-foreground">
              From prediction to explanation to phenotyping, SepsisPred provides a complete
              clinical decision support workflow.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="glass-card p-6 hover:border-primary/30 transition-colors">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clinical Features Section */}
      <section className="py-20 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                10 Critical <span className="gradient-text">Clinical Parameters</span>
              </h2>
              <p className="text-muted-foreground mb-8">
                Our model analyzes the most important clinical indicators for sepsis detection,
                selected based on clinical guidelines and feature importance analysis.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {clinicalFeatures.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-8">
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>ICULOS</span>
                    <span className="text-primary">18% importance</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full w-[90%] rounded-full bg-gradient-to-r from-primary to-accent" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>MAP</span>
                    <span className="text-primary">15% importance</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full w-[75%] rounded-full bg-gradient-to-r from-primary to-accent" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Lactate</span>
                    <span className="text-primary">14% importance</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-primary to-accent" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Heart Rate</span>
                    <span className="text-primary">12% importance</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-primary to-accent" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Respiratory Rate</span>
                    <span className="text-primary">10% importance</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full w-[50%] rounded-full bg-gradient-to-r from-primary to-accent" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-accent/10" />
            
            <div className="relative">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                Ready to Improve Patient Outcomes?
              </h2>
              <p className="max-w-xl mx-auto text-muted-foreground mb-8">
                Start using SepsisPred today to identify at-risk patients earlier and make
                data-driven clinical decisions.
              </p>
              <Button asChild size="lg" className="h-12 px-8 text-base glow-teal">
                <Link href="/predict">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <span className="font-semibold">SepsisPred</span>
            </div>
            <p className="text-sm text-muted-foreground">
              For research and educational purposes. Not for clinical diagnosis.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
