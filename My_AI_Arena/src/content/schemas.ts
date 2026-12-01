import { z } from 'zod';
export const schemas = {
  pages: {
    home: z.object({
      "hero": z.object({
        "badge": z.string(),
        "headline1": z.string(),
        "headline2": z.string(),
        "subheadline": z.string(),
        "ctaPrimary": z.string(),
        "ctaSecondary": z.string()
      }),
      "modelStrip": z.object({
        "label": z.string()
      }),
      "features": z.object({
        "eyebrow": z.string(),
        "headline": z.string(),
        "chatCard": z.object({
          "title": z.string(),
          "desc": z.string()
        }),
        "compareCard": z.object({
          "title": z.string(),
          "desc": z.string()
        }),
        "smallCards": z.array(z.object({
          "id": z.string(),
          "title": z.string(),
          "desc": z.string()
        }))
      }),
      "tools": z.object({
        "eyebrow": z.string(),
        "headline1": z.string(),
        "headline2": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "label": z.string(),
          "desc": z.string()
        }))
      }),
      "stats": z.array(z.object({
        "id": z.string(),
        "value": z.string(),
        "label": z.string()
      })),
      "cta": z.object({
        "headline1": z.string(),
        "headline2": z.string(),
        "subtext": z.string(),
        "ctaPrimary": z.string(),
        "ctaSecondary": z.string()
      })
    }),
    login: z.object({
      "hero": z.object({
        "title": z.string(),
        "subtitle": z.string()
      }),
      "form": z.object({
        "emailPlaceholder": z.string(),
        "passwordPlaceholder": z.string(),
        "forgotPassword": z.string(),
        "submitButton": z.string(),
        "googleButton": z.string(),
        "signupPrompt": z.string(),
        "signupLink": z.string()
      })
    }),
    signup: z.object({
      "hero": z.object({
        "title": z.string(),
        "subtitle": z.string()
      }),
      "form": z.object({
        "namePlaceholder": z.string(),
        "emailPlaceholder": z.string(),
        "passwordPlaceholder": z.string(),
        "submitButton": z.string(),
        "googleButton": z.string(),
        "loginPrompt": z.string(),
        "loginLink": z.string()
      }),
      "success": z.object({
        "title": z.string(),
        "message": z.string(),
        "backLink": z.string()
      })
    }),
    forgot_password: z.object({
      "hero": z.object({
        "title": z.string(),
        "subtitle": z.string()
      }),
      "form": z.object({
        "emailPlaceholder": z.string(),
        "submitButton": z.string(),
        "backLink": z.string()
      }),
      "success": z.object({
        "title": z.string(),
        "message": z.string(),
        "backLink": z.string()
      })
    }),
    dashboard: z.object({
      "hero": z.object({
        "greeting": z.string(),
        "subtitle": z.string()
      }),
      "stats": z.object({
        "totalChats": z.string(),
        "messages": z.string(),
        "modelsUsed": z.string(),
        "activeModels": z.string()
      }),
      "sections": z.object({
        "quickActions": z.string(),
        "recentChats": z.string(),
        "popularModels": z.string(),
        "aiTools": z.string()
      })
    })
  }
};
export type Schemas = typeof schemas;