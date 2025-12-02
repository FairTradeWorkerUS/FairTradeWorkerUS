import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  X,
  Wrench,
  Star,
  CheckCircle,
  TrendUp,
  Certificate,
  Clock,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { dataStore } from '@/lib/store';
import type { User } from '@/lib/types';
import { toast } from 'sonner';

interface SkillsManagerProps {
  user: User;
  onUpdate?: () => void;
}

interface Skill {
  name: string;
  experience: number; // years
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  certifications?: string[];
  verified: boolean;
}

const SKILL_CATEGORIES = [
  'Electrical', 'Plumbing', 'HVAC', 'Roofing', 'Flooring',
  'Painting', 'Drywall', 'Carpentry', 'Concrete', 'Landscaping',
  'Tile Work', 'Windows & Doors', 'Insulation', 'Siding', 'Decking',
];

const EXPERIENCE_LEVELS = [
  { value: 'beginner', label: 'Beginner (0-2 years)', color: '#10b981' },
  { value: 'intermediate', label: 'Intermediate (2-5 years)', color: '#3b82f6' },
  { value: 'advanced', label: 'Advanced (5-10 years)', color: '#f59e0b' },
  { value: 'expert', label: 'Expert (10+ years)', color: '#ef4444' },
];

export function SkillsManager({ user, onUpdate }: SkillsManagerProps) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    experience: '',
    level: 'intermediate' as Skill['level'],
    certifications: '',
  });

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    loadSkills();
  }, [user]);

  const loadSkills = () => {
    if (user.contractorProfile?.skills) {
      const loadedSkills: Skill[] = user.contractorProfile.skills.map((skill, index) => ({
        name: skill,
        experience: 5 + index, // Default experience
        level: index < 2 ? 'expert' : index < 4 ? 'advanced' : 'intermediate',
        verified: true,
      }));
      setSkills(loadedSkills);
    }
  };

  const handleAddSkill = async () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a skill name');
      return;
    }

    if (skills.some(s => s.name.toLowerCase() === formData.name.toLowerCase())) {
      toast.error('This skill already exists');
      return;
    }

    const newSkill: Skill = {
      name: formData.name,
      experience: parseInt(formData.experience) || 0,
      level: formData.level,
      certifications: formData.certifications ? formData.certifications.split(',').map(s => s.trim()) : [],
      verified: false, // Would be verified by admin in production
    };

    const updatedSkills = [...skills, newSkill];
    setSkills(updatedSkills);

    // Update user profile
    if (user.contractorProfile) {
      const updatedUser: User = {
        ...user,
        contractorProfile: {
          ...user.contractorProfile,
          skills: updatedSkills.map(s => s.name),
        },
      };
      await dataStore.saveUser(updatedUser);
    }

    toast.success(`${newSkill.name} added successfully!`);
    setFormData({ name: '', experience: '', level: 'intermediate', certifications: '' });
    setShowAddForm(false);
    onUpdate?.();
  };

  const handleRemoveSkill = async (skillName: string) => {
    const updatedSkills = skills.filter(s => s.name !== skillName);
    setSkills(updatedSkills);

    if (user.contractorProfile) {
      const updatedUser: User = {
        ...user,
        contractorProfile: {
          ...user.contractorProfile,
          skills: updatedSkills.map(s => s.name),
        },
      };
      await dataStore.saveUser(updatedUser);
    }

    toast.success('Skill removed');
    onUpdate?.();
  };

  const getLevelColor = (level: Skill['level']) => {
    const levelData = EXPERIENCE_LEVELS.find(l => l.value === level);
    return levelData?.color || '#6b7280';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold mb-1">Manage Your Skills</h3>
          <p className="text-sm text-muted-foreground">
            Add skills to increase your job opportunities and match rate
          </p>
        </div>
        <PushableButton
          onClick={() => setShowAddForm(!showAddForm)}
          color="#008bf8"
          size="sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Skill
        </PushableButton>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Add New Skill</span>
                  <Button variant="ghost" size="icon" onClick={() => setShowAddForm(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Skill Name *</Label>
                  <Select
                    value={formData.name}
                    onValueChange={(v) => setFormData({ ...formData, name: v })}
                  >
                    <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                      <SelectValue placeholder="Select or type a skill" />
                    </SelectTrigger>
                    <SelectContent>
                      {SKILL_CATEGORIES.filter(cat => !skills.some(s => s.name === cat)).map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Or type a custom skill"
                    className="mt-2"
                    style={{ backgroundColor: 'var(--background)' }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Years of Experience</Label>
                    <Input
                      type="number"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                      placeholder="0"
                      min="0"
                      style={{ backgroundColor: 'var(--background)' }}
                    />
                  </div>
                  <div>
                    <Label>Experience Level</Label>
                    <Select
                      value={formData.level}
                      onValueChange={(v) => setFormData({ ...formData, level: v as Skill['level'] })}
                    >
                      <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EXPERIENCE_LEVELS.map(level => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Certifications (comma-separated)</Label>
                  <Input
                    value={formData.certifications}
                    onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                    placeholder="e.g., Licensed Electrician, EPA Certified"
                    style={{ backgroundColor: 'var(--background)' }}
                  />
                </div>

                <PushableButton onClick={handleAddSkill} color="#008bf8" className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Skill
                </PushableButton>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {skills.length === 0 ? (
        <Card style={{ backgroundColor: 'var(--card)' }}>
          <CardContent className="p-12 text-center">
            <Wrench className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h4 className="text-lg font-semibold mb-2">No Skills Added Yet</h4>
            <p className="text-muted-foreground mb-4">
              Add your skills to increase your visibility and job matches
            </p>
            <PushableButton onClick={() => setShowAddForm(true)} color="#008bf8">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Skill
            </PushableButton>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.map((skill, index) => (
            <Card key={index} style={{ backgroundColor: 'var(--card)' }}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${getLevelColor(skill.level)}20` }}
                    >
                      <Wrench className="w-6 h-6" style={{ color: getLevelColor(skill.level) }} />
                    </div>
                    <div>
                      <h4 className="font-bold">{skill.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="outline"
                          style={{
                            backgroundColor: `${getLevelColor(skill.level)}10`,
                            borderColor: getLevelColor(skill.level),
                            color: getLevelColor(skill.level),
                          }}
                        >
                          {skill.level.charAt(0).toUpperCase() + skill.level.slice(1)}
                        </Badge>
                        {skill.verified && (
                          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveSkill(skill.name)}
                    className="text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Experience
                    </span>
                    <span className="font-semibold">{skill.experience} years</span>
                  </div>
                  {skill.certifications && skill.certifications.length > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground mb-1">Certifications:</p>
                      <div className="flex flex-wrap gap-1">
                        {skill.certifications.map((cert, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            <Certificate className="w-3 h-3 mr-1" />
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

