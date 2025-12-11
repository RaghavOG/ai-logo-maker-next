'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Sparkles, Brain } from 'lucide-react'

export type ImageProvider = 'openai' | 'huggingface'

interface ProviderSelectorProps {
  selectedProvider: ImageProvider
  onProviderChange: (provider: ImageProvider) => void
}

type ProviderItem = {
  id: ImageProvider
  name: string
  description: string
  icon: typeof Sparkles
  color: string
  bgColor: string
  borderColor: string
  disabled?: boolean
}

const providers: ProviderItem[] = [
  {
    id: 'openai' as ImageProvider,
    name: 'ChatGPT (DALL-E 3)',
    description: 'High-quality, detailed images with OpenAI\'s DALL-E 3',
    icon: Sparkles,
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
  },
  {
    id: 'huggingface' as ImageProvider,
    name: 'Hugging Face',
    description: 'Fast generation with Flux-Midjourney-Mix2-LoRA model',
    icon: Brain,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
  },
]

export function ProviderSelector({ selectedProvider, onProviderChange }: ProviderSelectorProps) {
  return (
    <Card className="border-2">
      <CardContent className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Choose Image Generation Provider
          </h3>
          <p className="text-sm text-gray-600">
            Select which AI service to use for generating your logo
          </p>
        </div>

        <RadioGroup
          value={selectedProvider}
          onValueChange={(value) => onProviderChange(value as ImageProvider)}
          className="space-y-3"
        >
          {providers.map((provider) => {
            const Icon = provider.icon
            const isSelected = selectedProvider === provider.id
            const isDisabled = !!provider.disabled

            return (
              <div key={provider.id}>
                <RadioGroupItem
                  value={provider.id}
                  id={provider.id}
                  disabled={isDisabled}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={provider.id}
                  className={`flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? `${provider.bgColor} ${provider.borderColor} border-2 shadow-md`
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className={`mt-1 ${provider.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${isSelected ? provider.color : 'text-gray-900'}`}>
                        {provider.name}
                      </span>
                      {isDisabled && (
                        <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-600 rounded-full">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {provider.description}
                    </p>
                  </div>
                  {isSelected && (
                    <div className={`w-5 h-5 rounded-full ${provider.bgColor} flex items-center justify-center`}>
                      <div className={`w-3 h-3 rounded-full ${
                        provider.id === 'openai' ? 'bg-green-600' : 'bg-purple-600'
                      }`} />
                    </div>
                  )}
                </Label>
              </div>
            )
          })}
        </RadioGroup>
      </CardContent>
    </Card>
  )
}

