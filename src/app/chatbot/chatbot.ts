import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-chatbot',
  template: '',
})
export class Chatbot implements OnInit, OnDestroy{
  private scriptElement?: HTMLScriptElement;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadChatbot();

    // Escuchar cambios de ruta
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.handleRouteChange(event.urlAfterRedirects);
      });
  }

  private loadChatbot(): void {
    (window as any).watsonAssistantChatOptions = {
      integrationID: "cd0d2b62-4ca5-4e61-ae1e-651887030b83",
      region: "us-south",
      serviceInstanceID: "6c2ee651-8ffd-441c-95c0-7e8a6fdec264",
      onLoad: (instance: any) => {
        (window as any).watsonAssistantChatInstance = instance;
        instance.render();
      }
    };

    this.scriptElement = document.createElement('script');
    this.scriptElement.src =
      'https://web-chat.global.assistant.watson.appdomain.cloud/versions/latest/WatsonAssistantChatEntry.js';
    this.scriptElement.async = true;
    document.head.appendChild(this.scriptElement);
  }

  private handleRouteChange(url: string): void {
    const instance = (window as any).watsonAssistantChatInstance;

    if (!instance) return;

    const allowedRoutes = ['/inicio/bienvenida'];

    if (allowedRoutes.includes(url)) {
      instance.show();
    } else {
      instance.hide(); 
    }
  }

  ngOnDestroy(): void {
    const instance = (window as any).watsonAssistantChatInstance;

    if (instance) {
      instance.destroy();
      delete (window as any).watsonAssistantChatInstance;
    }

    if (this.scriptElement) {
      document.head.removeChild(this.scriptElement);
    }
  }
}
