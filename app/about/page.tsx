import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Activity,
  Brain,
  Database,
  GitBranch,
  Shield,
  Microscope,
  Users,
  BarChart3,
  CheckCircle,
  AlertTriangle,
  BookOpen,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const techStack = [
  { name: 'Next.js 16', description: 'React framework with App Router', icon: GitBranch },
  { name: 'TypeScript', description: 'Type-safe development', icon: Shield },
  { name: 'Tailwind CSS', description: 'Utility-first styling', icon: Activity },
  { name: 'Recharts', description: 'Data visualization library', icon: BarChart3 },
  { name: 'shadcn/ui', description: 'Accessible UI components', icon: Users },
];

const models = [
  {
    name: 'Random Forest',
    accuracy: '91%',
    description: 'Ensemble of decision trees for robust classification',
    pros: ['Handles missing data', 'Feature importance', 'Low overfitting risk'],
  },
  {
    name: 'XGBoost',
    accuracy: '94%',
    description: 'Gradient boosting with regularization',
    pros: ['High accuracy', 'Fast training', 'Handles imbalanced data'],
  },
  {
    name: 'Neural Network',
    accuracy: '89%',
    description: 'Multi-layer perceptron for pattern recognition',
    pros: ['Complex patterns', 'Non-linear relationships', 'Scalable'],
  },
];

const features = [
  {
    name: 'ICULOS',
    fullName: 'ICU Length of Stay',
    importance: 18,
    description: 'Hours since ICU admission',
  },
  {
    name: 'MAP',
    fullName: 'Mean Arterial Pressure',
    importance: 15,
    description: 'Average arterial blood pressure',
  },
  {
    name: 'Lactate',
    fullName: 'Blood Lactate',
    importance: 14,
    description: 'Marker of tissue hypoperfusion',
  },
  {
    name: 'HR',
    fullName: 'Heart Rate',
    importance: 12,
    description: 'Beats per minute',
  },
  {
    name: 'Resp',
    fullName: 'Respiratory Rate',
    importance: 10,
    description: 'Breaths per minute',
  },
  {
    name: 'O2Sat',
    fullName: 'Oxygen Saturation',
    importance: 8,
    description: 'Blood oxygen level',
  },
];

const references = [
  {
    title: 'PhysioNet Challenge 2019',
    url: 'https://physionet.org/content/challenge-2019/',
    description: 'Early Prediction of Sepsis from Clinical Data',
  },
  {
    title: 'Sepsis-3 Definitions',
    url: 'https://jamanetwork.com/journals/jama/fullarticle/2492881',
    description: 'Third International Consensus Definitions for Sepsis',
  },
  {
    title: 'SHAP: A Unified Approach',
    url: 'https://arxiv.org/abs/1705.07874',
    description: 'Lundberg & Lee, NeurIPS 2017',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <Activity className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">About SepsisPred</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            AI-Powered <span className="gradient-text">Sepsis Prediction</span>
          </h1>
          <p className="max-w-2xl mx-auto text-muted-foreground">
            SepsisPred is a clinical decision support system that combines ensemble machine learning
            with explainable AI to help clinicians identify sepsis risk early and understand predictions.
          </p>
        </div>

        {/* Mission */}
        <Card className="glass-card mb-8">
          <CardContent className="pt-6">
            <div className="grid gap-8 md:grid-cols-2 items-center">
              <div>
                <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
                <p className="text-muted-foreground mb-4">
                  Sepsis is a life-threatening condition affecting millions worldwide, with mortality
                  rates increasing significantly with each hour of delayed treatment. Early detection
                  is critical for improving patient outcomes.
                </p>
                <p className="text-muted-foreground">
                  SepsisPred aims to support clinicians by providing real-time risk assessment,
                  transparent AI explanations, and patient phenotyping to enable personalized
                  treatment decisions.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="glass rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold gradient-text">49M</div>
                  <div className="text-sm text-muted-foreground">Annual sepsis cases</div>
                </div>
                <div className="glass rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold gradient-text">11M</div>
                  <div className="text-sm text-muted-foreground">Deaths per year</div>
                </div>
                <div className="glass rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold gradient-text">7.6%</div>
                  <div className="text-sm text-muted-foreground">Mortality per hour delay</div>
                </div>
                <div className="glass rounded-lg p-4 text-center">
                  <div className="text-3xl font-bold gradient-text">94%</div>
                  <div className="text-sm text-muted-foreground">Model accuracy</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-center">How It Works</h2>
          <div className="grid gap-6 md:grid-cols-4">
            <Card className="glass-card">
              <CardContent className="pt-6 text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Database className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">1. Data Input</h3>
                <p className="text-sm text-muted-foreground">
                  Enter 10 critical clinical parameters including vitals and lab values
                </p>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="pt-6 text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">2. ML Prediction</h3>
                <p className="text-sm text-muted-foreground">
                  Ensemble of RF, XGBoost, and NN models generates risk assessment
                </p>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="pt-6 text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Microscope className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">3. SHAP Explanation</h3>
                <p className="text-sm text-muted-foreground">
                  Transparent feature contributions explain each prediction
                </p>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="pt-6 text-center">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">4. Phenotyping</h3>
                <p className="text-sm text-muted-foreground">
                  K-Means clustering identifies patient phenotype for treatment
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Models */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-center">Machine Learning Models</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {models.map((model) => (
              <Card key={model.name} className="glass-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <span className="text-lg font-bold text-primary">{model.accuracy}</span>
                  </div>
                  <CardDescription>{model.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {model.pros.map((pro, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                        {pro}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Features */}
        <Card className="glass-card mb-12">
          <CardHeader>
            <CardTitle>Clinical Features Used</CardTitle>
            <CardDescription>
              The 10 most important clinical parameters for sepsis prediction
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.name} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{feature.importance}%</span>
                  </div>
                  <div>
                    <div className="font-medium">{feature.name}</div>
                    <div className="text-xs text-muted-foreground">{feature.fullName}</div>
                    <div className="text-xs text-muted-foreground mt-1">{feature.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tech Stack */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-center">Technology Stack</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {techStack.map((tech) => {
              const Icon = tech.icon;
              return (
                <div key={tech.name} className="glass rounded-lg px-4 py-3 flex items-center gap-3">
                  <Icon className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium text-sm">{tech.name}</div>
                    <div className="text-xs text-muted-foreground">{tech.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Disclaimer */}
        <Card className="glass-card mb-12 border-amber-500/30">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-amber-400" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-400 mb-2">Important Disclaimer</h3>
                <p className="text-sm text-muted-foreground">
                  SepsisPred is designed for research and educational purposes only. It is not intended
                  to replace clinical judgment or serve as a diagnostic tool. All predictions should be
                  validated by qualified healthcare professionals. The models are trained on historical
                  data and may not account for all clinical scenarios.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* References */}
        <Card className="glass-card mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              References & Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {references.map((ref) => (
                <a
                  key={ref.title}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <div>
                    <div className="font-medium">{ref.title}</div>
                    <div className="text-sm text-muted-foreground">{ref.description}</div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </a>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-muted-foreground mb-6">
            Try the prediction engine or explore the dashboard to see SepsisPred in action.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="glow-teal">
              <Link href="/predict">
                <Brain className="mr-2 h-5 w-5" />
                Start Prediction
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/dashboard">
                <BarChart3 className="mr-2 h-5 w-5" />
                View Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
