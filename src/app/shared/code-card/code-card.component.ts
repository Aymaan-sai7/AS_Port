import {
  ChangeDetectionStrategy,
  Component,
  Input,
} from '@angular/core';

import {
  CodeLanguage,
} from '../../core/models/build.model';

@Component({
  selector: 'app-code-card',
  standalone: true,
  templateUrl: './code-card.component.html',
  styleUrl: './code-card.component.css',
  changeDetection:
    ChangeDetectionStrategy.OnPush,
})
export class CodeCardComponent {
  @Input({ required: true })
  code = '';

  @Input()
  filename = 'snippet.ts';

  @Input()
  language: CodeLanguage =
    'typescript';

  get languageLabel(): string {
    switch (this.language) {
      case 'typescript':
        return 'TypeScript';

      case 'tsx':
        return 'TSX';

      case 'csharp':
        return 'C#';

      case 'sql':
        return 'SQL';

      case 'html':
        return 'HTML';

      case 'css':
        return 'CSS';

      default:
        return 'Code';
    }
  }

  get highlightedCode(): string {
    const escaped =
      this.escapeHtml(this.code);

    return this.highlight(
      escaped,
      this.language,
    );
  }

  private escapeHtml(
    value: string,
  ): string {
    return value
      .replace(
        /&/g,
        '&amp;',
      )
      .replace(
        /</g,
        '&lt;',
      )
      .replace(
        />/g,
        '&gt;',
      )
      .replace(
        /"/g,
        '&quot;',
      )
      .replace(
        /'/g,
        '&#039;',
      );
  }

  private highlight(
    code: string,
    language: CodeLanguage,
  ): string {
    let result = code;

    const placeholders: string[] = [];

    const protect = (
      html: string,
    ): string => {
      const index =
        placeholders.length;

      placeholders.push(html);

      return `___TOKEN_${index}___`;
    };

    result = result.replace(
      /(\/\*[\s\S]*?\*\/|\/\/.*$|<!--[\s\S]*?-->)/gm,
      (match) =>
        protect(
          `<span class="token-comment">${match}</span>`,
        ),
    );

    result = result.replace(
      /(&quot;.*?&quot;|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`)/g,
      (match) =>
        protect(
          `<span class="token-string">${match}</span>`,
        ),
    );

    if (language === 'sql') {
      result = result.replace(
        /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|JOIN|INNER|LEFT|RIGHT|ON|AND|OR|AS|ORDER|BY|GROUP|HAVING|LIMIT|PRIMARY|KEY|NULL|NOT|DISTINCT)\b/gi,
        '<span class="token-keyword">$1</span>',
      );
    } else {
      result = result.replace(
        /\b(import|from|export|default|const|let|var|function|return|if|else|for|while|new|class|interface|extends|implements|public|private|protected|async|await|try|catch|throw|typeof|instanceof|this|true|false|null|undefined|void|switch|case|break)\b/g,
        '<span class="token-keyword">$1</span>',
      );
    }

    result = result.replace(
      /\b\d+(?:\.\d+)?\b/g,
      '<span class="token-number">$&</span>',
    );

    result = result.replace(
      /\b([A-Z][A-Za-z0-9_]*)\b/g,
      '<span class="token-type">$1</span>',
    );

    result = result.replace(
      /\b([a-zA-Z_$][\w$]*)\s*(?=\()/g,
      '<span class="token-function">$1</span>',
    );

    result = result.replace(
      /___TOKEN_(\d+)___/g,
      (_, index) =>
        placeholders[
          Number(index)
        ],
    );

    return result;
  }
}
