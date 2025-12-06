// Contractor Skills Management Page
'use client';

import { useState, useEffect } from 'react';
import { Plus, X, CheckCircle, Star, Medal, Trash } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { SERVICE_CATEGORIES } from '@/types/service-categories';
import { dataStore } from '@/lib/store';
import { toast } from 'sonner';
import type { User } from '@/lib/types';

interface ContractorSkillsPageProps {
  user: User;
}

export function ContractorSkillsPage({ user }: ContractorSkillsPageProps) {
  const [skills, setSkills] = useState(user?.contractorProfile?.serviceSpecialties || []);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    categoryId: '',
    subcategoryId: '',
    service: '',
    yearsExperience: 0,
    certifications: [] as string[],
  });
  const [newCertification, setNewCertification] = useState('');

  const selectedCategory = SERVICE_CATEGORIES.find(c => c.id === formData.categoryId);
  const selectedSubcategory = selectedCategory?.subcategories.find(s => s.id === formData.subcategoryId);

  const handleAddSkill = async () => {
    if (!formData.categoryId || !formData.subcategoryId || !formData.service) {
      toast.error('Please fill in all required fields');
      return;
    }

    const newSkill = {
      categoryId: formData.categoryId,
      subcategoryId: formData.subcategoryId,
      services: [formData.service],
      yearsExperience: formData.yearsExperience,
      certifications: formData.certifications,
    };

    setLoading(true);
    try {
      const updatedSkills = [...skills, newSkill];
      setSkills(updatedSkills);
      
      // Update user profile
      if (user?.id) {
        const updatedUser = {
          ...user,
          contractorProfile: {
            ...user.contractorProfile!,
            serviceSpecialties: updatedSkills,
          },
        };
        await dataStore.saveUser(updatedUser);
        await dataStore.setCurrentUser(updatedUser);
        toast.success('Skill added successfully');
      }

      // Reset form
      setFormData({
        categoryId: '',
        subcategoryId: '',
        service: '',
        yearsExperience: 0,
        certifications: [],
      });
      setShowAddForm(false);
    } catch (error) {
      console.error('Failed to add skill:', error);
      toast.error('Failed to add skill');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSkill = async (index: number) => {
    setLoading(true);
    try {
      const updatedSkills = skills.filter((_, i) => i !== index);
      setSkills(updatedSkills);
      
      if (user?.id) {
        const updatedUser = {
          ...user,
          contractorProfile: {
            ...user.contractorProfile!,
            serviceSpecialties: updatedSkills,
          },
        };
        await dataStore.saveUser(updatedUser);
        await dataStore.setCurrentUser(updatedUser);
        toast.success('Skill removed successfully');
      }
    } catch (error) {
      console.error('Failed to remove skill:', error);
      toast.error('Failed to remove skill');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCertification = () => {
    if (newCertification.trim()) {
      setFormData({
        ...formData,
        certifications: [...formData.certifications, newCertification.trim()],
      });
      setNewCertification('');
    }
  };

  const handleRemoveCertification = (index: number) => {
    setFormData({
      ...formData,
      certifications: formData.certifications.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Skills</h2>
          <p className="text-muted-foreground">Manage your service specialties and certifications</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Skill
        </Button>
      </div>

      {/* Add Skill Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Skill</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={formData.categoryId} onValueChange={(value) => {
                  setFormData({ ...formData, categoryId: value, subcategoryId: '', service: '' });
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_CATEGORIES.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Subcategory</Label>
                <Select 
                  value={formData.subcategoryId} 
                  onValueChange={(value) => {
                    setFormData({ ...formData, subcategoryId: value, service: '' });
                  }}
                  disabled={!formData.categoryId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedCategory?.subcategories.map(subcategory => (
                      <SelectItem key={subcategory.id} value={subcategory.id}>
                        {subcategory.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Service</Label>
                <Select 
                  value={formData.service} 
                  onValueChange={(value) => setFormData({ ...formData, service: value })}
                  disabled={!formData.subcategoryId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedSubcategory?.services.map(service => (
                      <SelectItem key={service} value={service}>
                        {service}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Years of Experience</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.yearsExperience}
                  onChange={(e) => setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div>
              <Label>Certifications</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  placeholder="Add certification"
                  value={newCertification}
                  onChange={(e) => setNewCertification(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCertification();
                    }
                  }}
                />
                <Button type="button" onClick={handleAddCertification} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.certifications.map((cert, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {cert}
                    <button
                      onClick={() => handleRemoveCertification(index)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddSkill} disabled={loading}>
                Add Skill
              </Button>
              <Button variant="outline" onClick={() => {
                setShowAddForm(false);
                setFormData({
                  categoryId: '',
                  subcategoryId: '',
                  service: '',
                  yearsExperience: 0,
                  certifications: [],
                });
              }}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Skills List */}
      {skills.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Star className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
            <h3 className="text-lg font-semibold mb-2">No Skills Added Yet</h3>
            <p className="text-muted-foreground mb-4">
              Add your service specialties to help homeowners find you for relevant jobs
            </p>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Skill
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skills.map((skill, index) => {
            const category = SERVICE_CATEGORIES.find(c => c.id === skill.categoryId);
            const subcategory = category?.subcategories.find(s => s.id === skill.subcategoryId);
            
            return (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {category?.title || 'Unknown Category'}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {subcategory?.title || 'Unknown Subcategory'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveSkill(index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Services</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {skill.services.map((service, i) => (
                        <Badge key={i} variant="secondary">
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Medal className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{skill.yearsExperience} years</span>
                    </div>
                  </div>

                  {skill.certifications && skill.certifications.length > 0 && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Certifications</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {skill.certifications.map((cert, i) => (
                          <Badge key={i} variant="outline" className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
