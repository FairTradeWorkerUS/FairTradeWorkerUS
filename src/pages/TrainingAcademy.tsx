import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Play,
  CheckCircle,
  Clock,
  Star,
  Trophy,
  BookOpen,
  Certificate,
  ArrowRight,
  Lock,
  Users,
  Medal
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating: number;
  students: number;
  lessons: number;
  progress?: number;
  completed: boolean;
  locked: boolean;
  instructor: string;
  thumbnail: string;
}

interface Certification {
  id: string;
  name: string;
  description: string;
  requirements: string[];
  earned: boolean;
  earnedDate?: string;
}

export function TrainingAcademy() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const courses: Course[] = [
    {
      id: '1',
      title: 'Contractor Business Fundamentals',
      description: 'Learn the essentials of running a successful contracting business',
      category: 'Business',
      duration: '4 hours',
      level: 'Beginner',
      rating: 4.8,
      students: 1234,
      lessons: 12,
      progress: 65,
      completed: false,
      locked: false,
      instructor: 'John Martinez',
      thumbnail: '/hero-background.png',
    },
    {
      id: '2',
      title: 'Advanced Bidding Strategies',
      description: 'Master the art of creating winning bids that maximize profit',
      category: 'Business',
      duration: '3 hours',
      level: 'Advanced',
      rating: 4.9,
      students: 856,
      lessons: 8,
      progress: 0,
      completed: false,
      locked: false,
      instructor: 'Sarah Johnson',
      thumbnail: '/hero-background.png',
    },
    {
      id: '3',
      title: 'Safety & Compliance Training',
      description: 'Essential safety protocols and compliance requirements for contractors',
      category: 'Safety',
      duration: '2 hours',
      level: 'Beginner',
      rating: 4.7,
      students: 2341,
      lessons: 6,
      progress: 100,
      completed: true,
      locked: false,
      instructor: 'Mike Chen',
      thumbnail: '/hero-background.png',
    },
    {
      id: '4',
      title: 'Customer Service Excellence',
      description: 'Build lasting relationships with clients through exceptional service',
      category: 'Business',
      duration: '2.5 hours',
      level: 'Intermediate',
      rating: 4.6,
      students: 678,
      lessons: 10,
      progress: 0,
      completed: false,
      locked: false,
      instructor: 'Lisa Anderson',
      thumbnail: '/hero-background.png',
    },
    {
      id: '5',
      title: 'Project Management for Contractors',
      description: 'Efficiently manage multiple projects and deadlines',
      category: 'Management',
      duration: '5 hours',
      level: 'Intermediate',
      rating: 4.8,
      students: 945,
      lessons: 15,
      progress: 0,
      completed: false,
      locked: true,
      instructor: 'David Wilson',
      thumbnail: '/hero-background.png',
    },
  ];

  const certifications: Certification[] = [
    {
      id: '1',
      name: 'Certified Professional Contractor',
      description: 'Demonstrate mastery of business fundamentals and best practices',
      requirements: [
        'Complete Contractor Business Fundamentals',
        'Complete Advanced Bidding Strategies',
        'Complete Customer Service Excellence',
        'Pass certification exam with 80% or higher',
      ],
      earned: false,
    },
    {
      id: '2',
      name: 'Safety Compliance Specialist',
      description: 'Certified in safety protocols and compliance requirements',
      requirements: [
        'Complete Safety & Compliance Training',
        'Pass safety exam with 90% or higher',
      ],
      earned: true,
      earnedDate: '2025-01-10',
    },
    {
      id: '3',
      name: 'Project Management Professional',
      description: 'Advanced certification in project management for contractors',
      requirements: [
        'Complete Project Management for Contractors',
        'Complete 5 real-world projects',
        'Pass PMP exam',
      ],
      earned: false,
    },
  ];

  const categories = ['all', 'Business', 'Safety', 'Management', 'Technical'];

  const filteredCourses = selectedCategory === 'all'
    ? courses
    : courses.filter(course => course.category === selectedCategory);

  const completedCourses = courses.filter(c => c.completed).length;
  const inProgressCourses = courses.filter(c => c.progress && c.progress > 0 && !c.completed).length;
  const totalProgress = courses.reduce((sum, c) => sum + (c.progress || 0), 0) / courses.length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <GraduationCap className="w-12 h-12 text-primary" weight="duotone" />
            <div>
              <h1 className="text-4xl font-bold">Training Academy</h1>
              <p className="text-muted-foreground">
                Build your skills and earn certifications to grow your business
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Total Courses</span>
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold">{courses.length}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Completed</span>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold">{completedCourses}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">In Progress</span>
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold">{inProgressCourses}</p>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Overall Progress</span>
              <Trophy className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold">{Math.round(totalProgress)}%</p>
          </Card>
        </div>

        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="certifications">Certifications</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          {/* Courses Tab */}
          <TabsContent value="courses">
            {/* Category Filter */}
            <div className="flex gap-2 mb-6 flex-wrap">
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(cat)}
                  size="sm"
                >
                  {cat === 'all' ? 'All Courses' : cat}
                </Button>
              ))}
            </div>

            {/* Courses Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-48 bg-gradient-to-br from-primary/20 to-primary/5">
                    {course.locked && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                        <Lock className="w-12 h-12 text-white" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <Badge variant="outline">{course.level}</Badge>
                    </div>
                    {course.completed && (
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-green-500">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Completed
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="text-xs">
                        {course.category}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-semibold">{course.rating}</span>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {course.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {course.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        {course.lessons} lessons
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {course.students}
                      </span>
                    </div>
                    {course.progress && course.progress > 0 && !course.completed && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span>{course.progress}%</span>
                        </div>
                        <Progress value={course.progress} className="h-2" />
                      </div>
                    )}
                    <PushableButton
                      size="lg"
                      color={course.locked ? "#f3f4f6" : "#008bf8"}
                      className="w-full"
                      disabled={course.locked}
                    >
                      {course.completed ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          View Certificate
                        </>
                      ) : course.progress && course.progress > 0 ? (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Continue Learning
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Start Course
                        </>
                      )}
                    </PushableButton>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Certifications Tab */}
          <TabsContent value="certifications">
            <div className="grid md:grid-cols-2 gap-6">
              {certifications.map((cert) => (
                <Card key={cert.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-lg bg-primary/10">
                        <Certificate className="w-8 h-8 text-primary" weight="duotone" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{cert.name}</h3>
                        {cert.earned && cert.earnedDate && (
                          <Badge className="bg-green-500 mt-1">
                            <Medal className="w-3 h-3 mr-1" />
                            Earned {new Date(cert.earnedDate).toLocaleDateString()}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-4">{cert.description}</p>
                  <div>
                    <h4 className="font-semibold mb-2">Requirements:</h4>
                    <ul className="space-y-2">
                      {cert.requirements.map((req, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          {cert.earned ? (
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-muted flex-shrink-0 mt-0.5" />
                          )}
                          <span className={cert.earned ? 'line-through text-muted-foreground' : ''}>
                            {req}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {!cert.earned && (
                    <PushableButton
                      size="lg"
                      color="#008bf8"
                      className="w-full mt-4"
                    >
                      Start Requirements
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </PushableButton>
                  )}
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 text-center">
                <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" weight="duotone" />
                <h3 className="text-xl font-bold mb-2">First Course Complete</h3>
                <Badge className="bg-green-500">Earned</Badge>
              </Card>
              <Card className="p-6 text-center opacity-50">
                <Star className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
                <h3 className="text-xl font-bold mb-2">Perfect Score</h3>
                <Badge variant="outline">Locked</Badge>
              </Card>
              <Card className="p-6 text-center opacity-50">
                <Medal className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
                <h3 className="text-xl font-bold mb-2">Certification Master</h3>
                <Badge variant="outline">Locked</Badge>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
