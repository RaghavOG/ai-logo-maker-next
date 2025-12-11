'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { SignInButton } from '@clerk/clerk-react'
import { useAuth } from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Palette, Type, Wand2, Sparkles } from 'lucide-react'
import { Button as MovingButton } from '@/components/ui/moving-border'
import { ProviderSelector, ImageProvider } from '@/components/ui/provider-selector'

const colorSchemes = [
  { name: 'Warm & Cozy', colors: ['#F6FEDB', '#E6D3A3', '#D8D174', '#B6C454', '#91972A'] },
  { name: 'Cool & Fresh', colors: ['#616163', '#44FFD2', '#87F6FF', '#DAF5FF', '#FFBFA0'] },
  { name: 'Pastel Dream', colors: ['#F9E0D9', '#E6DBD0', '#7D6167', '#754F5B', '#5D4954'] },
  { name: 'Nature Vibes', colors: ['#CACFD6', '#D6E5E3', '#9FD8CB', '#517664', '#2D3319'] },
  { name: 'Royal Purple', colors: ['#F3E0EC', '#EAD5E6', '#F2BEFC', '#CA9CE1', '#685F74'] },
  { name: 'Dark & Bold', colors: ['#000505', '#3B3355', '#5D5D81', '#BFCDE0', '#FEFCFD'] },
]

const logoStyles = [
  'Cartoon Logo',
  'App Logo',
  'Modern Mascot',
  'Black & White Line',
  'Minimalist',
  'Vintage Custom',
  'Modern Sharp',
  'Luxury Design',
  'Icon & Text',
]

interface ColorScheme {
  name: string;
  colors: string[];
}

const ColorSchemeCard = ({ scheme, selected, onClick }: { scheme: ColorScheme; selected: boolean; onClick: () => void }) => (
  <div
    onClick={onClick}
    className={`cursor-pointer group relative rounded-xl overflow-hidden transition-all duration-300 ${selected ? 'ring-2 ring-blue-600 shadow-xl scale-105' : 'hover:shadow-lg hover:scale-102 border border-gray-200'
      }`}
  >
    <div className="p-4 bg-white">
      <div className="flex justify-between items-center mb-3">
        <span className="font-medium text-gray-900">{scheme.name}</span>
        {selected && <Check className="w-5 h-5 text-blue-600" />}
      </div>
      <div className="flex h-12 rounded-lg overflow-hidden ring-1 ring-black/5">
        {scheme.colors.map((color, index) => (
          <div
            key={index}
            className="flex-1"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  </div>
)

const CustomColorPicker = ({ colors, onChange }: { colors: string[], onChange: (index: number, color: string) => void }) => (
  <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm mt-6">
    <p className="font-medium text-gray-900 mb-4 flex items-center gap-2">
      <Palette className="w-4 h-4" /> Custom Colors
    </p>
    <div className="flex flex-wrap gap-4">
      {colors && colors.map((color, index) => (
        <div key={index} className="flex flex-col items-center gap-2">
          <div className="relative w-12 h-12 rounded-full overflow-hidden ring-2 ring-gray-100 shadow-sm transition-transform hover:scale-110">
            <input
              type="color"
              value={color}
              onChange={(e) => onChange(index, e.target.value)}
              className="absolute inset-0 w-[150%] h-[150%] -top-[25%] -left-[25%] cursor-pointer p-0 border-0"
            />
          </div>
        </div>
      ))}
    </div>
  </div>
)

export default function CreateLogoPage() {
  const [mounted, setMounted] = useState(false)
  const { userId, isLoaded } = useAuth()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    colorScheme: '',
    logoStyle: '',
    customColors: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF'],
    provider: 'huggingface' as ImageProvider,
  })
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  const router = useRouter()

  const validateStep = useCallback((stepNum: number): boolean => {
    const errors: Record<string, string> = {}
    
    switch (stepNum) {
      case 1:
        if (!formData.title.trim()) {
          errors.title = 'Brand name is required'
        } else if (formData.title.trim().length < 2) {
          errors.title = 'Brand name must be at least 2 characters'
        }
        break
      case 2:
        if (!formData.description.trim()) {
          errors.description = 'Description is required'
        } else if (formData.description.trim().length < 10) {
          errors.description = 'Description must be at least 10 characters'
        }
        break
      case 3:
        if (!formData.colorScheme) {
          errors.colorScheme = 'Please select a color scheme'
        }
        break
      case 4:
        if (!formData.logoStyle) {
          errors.logoStyle = 'Please select a logo style'
        }
        break
    }
    
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }, [formData.title, formData.description, formData.colorScheme, formData.logoStyle])

  const isStepValid = useCallback(() => {
    switch (step) {
      case 1: return formData.title.trim() !== '' && !validationErrors.title
      case 2: return formData.description.trim() !== '' && !validationErrors.description
      case 3: return formData.colorScheme !== '' && !validationErrors.colorScheme
      case 4: return formData.logoStyle !== '' && !validationErrors.logoStyle
      default: return true
    }
  }, [step, formData.title, formData.description, formData.colorScheme, formData.logoStyle, validationErrors])

  const handleNext = useCallback(() => {
    if (!validateStep(step)) {
      return
    }
    
    if (step < 5) {
      setStep(step + 1)
      setValidationErrors({})
    } else {
      localStorage.setItem('logoGenerationStep', '6')
      localStorage.setItem('autoStartGeneration', 'true')
      router.push('/logogen')
    }
  }, [step, router, validateStep])

  const handleBack = useCallback(() => {
    if (step > 1) setStep(step - 1)
  }, [step])

  useEffect(() => {
    setMounted(true)
    const storedData = localStorage.getItem('logoFormData')
    if (storedData) {
      setFormData(JSON.parse(storedData))
    }
  }, [])

  useEffect(() => {
    // Keyboard navigation handler
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && isStepValid() && !e.shiftKey) {
        e.preventDefault()
        handleNext()
      } else if (e.key === 'Escape' && step > 1) {
        handleBack()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [step, formData, validationErrors, isStepValid, handleNext, handleBack])

  if (!mounted || !isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => {
      const newData = { ...prev, [name]: value }
      localStorage.setItem('logoFormData', JSON.stringify(newData))
      return newData
    })
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => {
      const newData = { ...prev, [name]: value }
      localStorage.setItem('logoFormData', JSON.stringify(newData))
      return newData
    })
  }

  const handleColorSchemeSelect = (schemeName: string) => {
    const selectedScheme = colorSchemes.find(scheme => scheme.name === schemeName);
    setFormData(prev => {
      const newData = { ...prev, colorScheme: schemeName, customColors: selectedScheme ? selectedScheme.colors : prev.customColors };
      localStorage.setItem('logoFormData', JSON.stringify(newData));
      return newData;
    });
  };

  const handleCustomColorChange = (index: number, color: string) => {
    setFormData(prev => {
      const newColors = [...prev.customColors];
      newColors[index] = color;
      const newData = { ...prev, customColors: newColors, colorScheme: 'custom' };
      localStorage.setItem('logoFormData', JSON.stringify(newData));
      return newData;
    });
  };

  const steps = [
    { title: "Brand Name", icon: Type },
    { title: "Vision", icon: Wand2 },
    { title: "Colors", icon: Palette },
    { title: "Style", icon: SparklesIcon },
    { title: "Review", icon: Check },
  ]

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-4">
            {steps.map((s, i) => (
              <div key={i} className={`flex flex-col items-center gap-2 ${i + 1 === step ? 'text-blue-600' : i + 1 < step ? 'text-green-500' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${i + 1 === step ? 'border-blue-600 bg-blue-50' :
                    i + 1 < step ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'
                  }`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium hidden sm:block">{s.title}</span>
              </div>
            ))}
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-blue-600"
              initial={{ width: 0 }}
              animate={{ width: `${((step - 1) / 4) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-8 sm:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold text-gray-900">What&apos;s your brand name?</h2>
                      <p className="text-gray-500">This will be the main text in your logo</p>
                    </div>
                    <div>
                      <Input
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                        placeholder="e.g., TechFlow, GreenEats..."
                        className={`h-14 text-lg px-6 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 ${
                          validationErrors.title ? 'border-red-500 focus:border-red-500' : ''
                        }`}
                        autoFocus
                      />
                      {validationErrors.title && (
                        <p className="mt-2 text-sm text-red-600">{validationErrors.title}</p>
                      )}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold text-gray-900">Describe your vision</h2>
                      <p className="text-gray-500">Tell us about your brand, themes, and inspiration</p>
                    </div>
                    <div>
                      <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleTextareaChange}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                            handleNext()
                          }
                        }}
                        placeholder="e.g., A modern tech company focusing on AI and automation. We want something clean, futuristic, and blue..."
                        className={`min-h-[200px] text-lg p-6 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 resize-none ${
                          validationErrors.description ? 'border-red-500 focus:border-red-500' : ''
                        }`}
                        autoFocus
                      />
                      {validationErrors.description && (
                        <p className="mt-2 text-sm text-red-600">{validationErrors.description}</p>
                      )}
                      <p className="mt-2 text-xs text-gray-500">Press Ctrl+Enter (Cmd+Enter on Mac) to proceed</p>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold text-gray-900">Choose a color palette</h2>
                      <p className="text-gray-500">Select a scheme that matches your brand identity</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {colorSchemes.map((scheme) => (
                        <ColorSchemeCard
                          key={scheme.name}
                          scheme={scheme}
                          selected={formData.colorScheme === scheme.name}
                          onClick={() => {
                            handleColorSchemeSelect(scheme.name)
                            setValidationErrors(prev => ({ ...prev, colorScheme: '' }))
                          }}
                        />
                      ))}
                    </div>
                    <CustomColorPicker
                      colors={formData.customColors}
                      onChange={(index, color) => {
                        handleCustomColorChange(index, color)
                        setValidationErrors(prev => ({ ...prev, colorScheme: '' }))
                      }}
                    />
                    {validationErrors.colorScheme && (
                      <p className="text-sm text-red-600 text-center">{validationErrors.colorScheme}</p>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold text-gray-900">Select a style</h2>
                      <p className="text-gray-500">Choose the aesthetic that fits your brand</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {logoStyles.map((style) => (
                        <div
                          key={style}
                          onClick={() => {
                            setFormData(prev => {
                              const newData = { ...prev, logoStyle: style };
                              localStorage.setItem('logoFormData', JSON.stringify(newData));
                              return newData;
                            });
                            setValidationErrors(prev => ({ ...prev, logoStyle: '' }))
                          }}
                          className={`cursor-pointer p-4 rounded-xl border-2 transition-all duration-300 text-center flex items-center justify-center min-h-[100px] ${formData.logoStyle === style
                              ? 'border-blue-600 bg-blue-50 text-blue-700 font-semibold shadow-md'
                              : 'border-gray-100 hover:border-blue-200 hover:bg-gray-50 text-gray-600'
                            }`}
                        >
                          {style}
                        </div>
                      ))}
                    </div>
                    {validationErrors.logoStyle && (
                      <p className="text-sm text-red-600 text-center">{validationErrors.logoStyle}</p>
                    )}
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-8">
                    <div className="text-center space-y-2">
                      <h2 className="text-3xl font-bold text-gray-900">Ready to Generate?</h2>
                      <p className="text-gray-500">Review your choices and start the magic</p>
                    </div>

                    <div className="bg-blue-50/50 rounded-2xl p-8 border border-blue-100">
                      <h3 className="text-xl font-semibold mb-4 text-gray-900">Summary</h3>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Brand Name</dt>
                          <dd className="mt-1 text-lg font-medium text-gray-900">{formData.title}</dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Style</dt>
                          <dd className="mt-1 text-lg font-medium text-gray-900">{formData.logoStyle}</dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-sm font-medium text-gray-500">Vision</dt>
                          <dd className="mt-1 text-lg text-gray-900">{formData.description}</dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="text-sm font-medium text-gray-500">Color Palette</dt>
                          <dd className="mt-1 flex gap-2">
                            {(formData.colorScheme === 'custom' ? formData.customColors : colorSchemes.find(s => s.name === formData.colorScheme)?.colors || []).map((c, i) => (
                              <div key={i} className="w-8 h-8 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c }} />
                            ))}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <ProviderSelector
                      selectedProvider={formData.provider}
                      onProviderChange={(provider) => {
                        setFormData(prev => {
                          const newData = { ...prev, provider };
                          localStorage.setItem('logoFormData', JSON.stringify(newData));
                          return newData;
                        });
                      }}
                    />

                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-green-100 rounded-lg text-green-600">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">Free Plan</h4>
                          <ul className="mt-2 space-y-1 text-sm text-gray-600">
                            <li>• Unlimited generations</li>
                            <li>• Standard quality</li>
                            <li>• ~30s generation time</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex justify-between mt-12 pt-6 border-t border-gray-100">
              {step > 1 ? (
                <Button
                  onClick={handleBack}
                  variant="ghost"
                  className="text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
              ) : (
                <Button
                  onClick={() => router.push('/')}
                  variant="ghost"
                  className="text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                >
                  Cancel
                </Button>
              )}

              {step === 5 ? (
                userId ? (
                  <MovingButton
                    borderRadius="0.5rem"
                    className="bg-gray-900 text-white border-neutral-200 dark:border-slate-800"
                    onClick={handleNext}
                    disabled={!isStepValid()}
                  >
                    Generate Logo <Wand2 className="w-4 h-4 ml-2" />
                  </MovingButton>
                ) : (
                  <SignInButton mode="modal">
                    <MovingButton
                      borderRadius="0.5rem"
                      className="bg-gray-900 text-white border-neutral-200 dark:border-slate-800"
                    >
                      Sign in to Generate
                    </MovingButton>
                  </SignInButton>
                )
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid()}
                  className="bg-gray-900 hover:bg-blue-600 text-white px-8 rounded-full transition-all duration-300"
                >
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Helper component for icons
function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  )
}