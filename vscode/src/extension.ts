import type { ExtensionAPI } from '@typescript/native/vscode'
import type { Disposable, ExtensionContext } from 'vscode'

import { extensions } from 'vscode'

import pkg from '../../package.json' with { type: 'json' }

/**
 * Activate the VSCode extension.
 *
 * @param context
 *   The VSCode extension context.
 */
export async function activate(context: ExtensionContext): Promise<undefined> {
  let disposable: Disposable

  const unregister = (): undefined => {
    disposable?.dispose()
  }

  const register = async (): Promise<undefined> => {
    const extension = extensions.getExtension<ExtensionAPI>('typescriptteam.native-preview')

    if (!extension) {
      unregister()
      return
    }

    if (disposable) {
      return
    }

    const api = await extension.activate()

    if (!api) {
      return
    }

    const { name, typescript, version } = pkg
    const { compilerOptions, dynamicConfig } = typescript.contentMapper

    const { packageJSON } = context.extension

    disposable = api.registerContentMappers(`${packageJSON.publisher}.${packageJSON.name}`, [
      {
        extensions: typescript.contentMapper.extensions,
        inferredProjectContribution: {
          manifest: {
            name,
            version,
            exec: [process.execPath, context.asAbsolutePath('dist/server.js')],
            cwd: extension.extensionUri,
            compilerOptions,
            dynamicConfig
          }
        }
      }
    ])
  }

  context.subscriptions.push({ dispose: unregister })
  extensions.onDidChange(register)
  await register()
}
