import { BaseTranspiler } from "./baseTranspiler.js";
import ts, { TypeChecker } from 'typescript';

const parserConfig = {
    'ELSEIF_TOKEN': 'else if',
    'OBJECT_OPENING': '',
    'ARRAY_OPENING_TOKEN': '',
    'ARRAY_CLOSING_TOKEN': '',
    'PROPERTY_ASSIGNMENT_TOKEN': ',',
    'VAR_TOKEN': 'Object',
    'METHOD_TOKEN': '',
    'PROPERTY_ASSIGNMENT_OPEN': 'put("',
    'PROPERTY_ASSIGNMENT_CLOSE': '");',
    'SUPER_TOKEN': 'super',
    'SUPER_CALL_TOKEN': 'super',
    'FALSY_WRAPPER_OPEN': 'isTrue(',
    'FALSY_WRAPPER_CLOSE': ')',
    'COMPARISON_WRAPPER_OPEN' : "isEqual(",
    'COMPARISON_WRAPPER_CLOSE' : ")",
    'UKNOWN_PROP_WRAPPER_OPEN': 'this.call(',
    'UNKOWN_PROP_WRAPPER_CLOSE': ')',
    'UKNOWN_PROP_ASYNC_WRAPPER_OPEN': 'this.callAsync(',
    'UNKOWN_PROP_ASYNC_WRAPPER_CLOSE': ')',
    'DYNAMIC_CALL_OPEN': 'callDynamically(',
    'EQUALS_EQUALS_WRAPPER_OPEN': 'isEqual(',
    'EQUALS_EQUALS_WRAPPER_CLOSE': ')',
    'DIFFERENT_WRAPPER_OPEN': '!isEqual(',
    'DIFFERENT_WRAPPER_CLOSE': ')',
    'GREATER_THAN_WRAPPER_OPEN': 'isGreaterThan(',
    'GREATER_THAN_WRAPPER_CLOSE': ')',
    'GREATER_THAN_EQUALS_WRAPPER_OPEN': 'isGreaterThanOrEqual(',
    'GREATER_THAN_EQUALS_WRAPPER_CLOSE': ')',
    'LESS_THAN_WRAPPER_OPEN': 'isLessThan(',
    'LESS_THAN_WRAPPER_CLOSE': ')',
    'LESS_THAN_EQUALS_WRAPPER_OPEN': 'isLessThanOrEqual(',
    'LESS_THAN_EQUALS_WRAPPER_CLOSE': ')',
    'PLUS_WRAPPER_OPEN':'add(',
    'PLUS_WRAPPER_CLOSE':')',
    'MINUS_WRAPPER_OPEN':'subtract(',
    'MINUS_WRAPPER_CLOSE':')',
    'ARRAY_LENGTH_WRAPPER_OPEN': 'getArrayLength(',
    'ARRAY_LENGTH_WRAPPER_CLOSE': ')',
    'DIVIDE_WRAPPER_OPEN': 'divide(',
    'DIVIDE_WRAPPER_CLOSE': ')',
    'MULTIPLY_WRAPPER_OPEN': 'multiply(',
    'MULTIPLY_WRAPPER_CLOSE': ')',
    'INDEXOF_WRAPPER_OPEN': 'getIndexOf(',
    'INDEXOF_WRAPPER_CLOSE': ')',
    'MOD_WRAPPER_OPEN': 'mod(',
    'MOD_WRAPPER_CLOSE': ')',
    'FUNCTION_TOKEN': '',
    'INFER_VAR_TYPE': false,
    'INFER_ARG_TYPE': false,
};

export class JavaTranspiler extends BaseTranspiler {

    binaryExpressionsWrappers;

    constructor(config = {}) {
        config['parser'] = Object.assign ({}, parserConfig, config['parser'] ?? {});

        super(config);

        this.requiresParameterType = true;
        this.requiresReturnType = true;
        this.asyncTranspiling = false; // Java doesn't have async/await in the same way
        this.supportsFalsyOrTruthyValues = false;
        this.requiresCallExpressionCast = true;
        this.id = "Java";


        this.initConfig();

        // user overrides
        this.applyUserOverrides(config);
    }

    initConfig() {
        this.LeftPropertyAccessReplacements = {
            // 'this': 'this', // default
        };

        this.RightPropertyAccessReplacements = {
            'push': 'add', // list method
            'indexOf': 'indexOf', // list method
            'toUpperCase': 'toUpperCase',
            'toLowerCase': 'toLowerCase',
            'toString': 'toString',
            'length': 'size', // for collections
        };

        this.FullPropertyAccessReplacements = {
            'JSON.parse': 'parseJson', // custom helper method
            'console.log': 'System.out.println',
            'Number.MAX_SAFE_INTEGER': 'Long.MAX_VALUE',
            'Math.min': 'Math.min',
            'Math.max': 'Math.max',
            'Math.log': 'Math.log',
            'Math.abs': 'Math.abs',
            'Math.floor': 'Math.floor',
            'Math.pow': 'Math.pow',
        };

        this.CallExpressionReplacements = {
            'parseInt': 'Integer.parseInt',
            'parseFloat': 'Float.parseFloat',
        };

        this.ReservedKeywordsReplacements = {
            'string': 'str',
            'object': 'obj',
            'params': 'parameters',
            'base': 'bs',
            'internal': 'intern',
            'event': 'eventVar',
            'fixed': 'fixedVar',
            'final': 'finalVar',
            'class': 'classVar',
            'public': 'publicVar',
            'private': 'privateVar',
            'protected': 'protectedVar',
            'static': 'staticVar',
            'volatile': 'volatileVar',
            'transient': 'transientVar',
            'synchronized': 'synchronizedVar',
            'native': 'nativeVar',
            'strictfp': 'strictfpVar',
            'assert': 'assertVar',
            'enum': 'enumVar',
            'interface': 'interfaceVar',
            'package': 'packageVar',
            'import': 'importVar',
            'throws': 'throwsVar',
            'extends': 'extendsVar',
            'implements': 'implementsVar',
            'instanceof': 'instanceofVar',
            'new': 'newVar',
            'super': 'superVar',
            'this': 'thisVar',
            'void': 'voidVar',
            'boolean': 'booleanVar',
            'byte': 'byteVar',
            'char': 'charVar',
            'short': 'shortVar',
            'int': 'intVar',
            'long': 'longVar',
            'float': 'floatVar',
            'double': 'doubleVar',
            'true': 'trueVar',
            'false': 'falseVar',
            'null': 'nullVar',
            'goto': 'gotoVar',
            'const': 'constVar',
        };

        this.VariableTypeReplacements = {
            'string': 'String',
            'Str': 'String',
            'number': 'BigDecimal',
            'Int': 'Long',
            'Num': 'BigDecimal',
            'Dict': 'Map<String, Object>',
            'Strings': 'List<String>',
            'List': 'List<Object>',
            'boolean': 'boolean',
        };

        this.ArgTypeReplacements = {
            'string': 'String',
            'Str': 'String',
            'number': 'BigDecimal',
            'Int': 'Long',
            'Num': 'BigDecimal',
            'Dict': 'Map<String, Object>',
            'Strings': 'List<String>',
            'List': 'List<Object>',
            'boolean': 'boolean',
        };

        this.binaryExpressionsWrappers = {
            [ts.SyntaxKind.EqualsEqualsToken]: [this.EQUALS_EQUALS_WRAPPER_OPEN, this.EQUALS_EQUALS_WRAPPER_CLOSE],
            [ts.SyntaxKind.EqualsEqualsEqualsToken]: [this.EQUALS_EQUALS_WRAPPER_OPEN, this.EQUALS_EQUALS_WRAPPER_CLOSE],
            [ts.SyntaxKind.ExclamationEqualsToken]: [this.DIFFERENT_WRAPPER_OPEN, this.DIFFERENT_WRAPPER_CLOSE],
            [ts.SyntaxKind.ExclamationEqualsEqualsToken]: [this.DIFFERENT_WRAPPER_OPEN, this.DIFFERENT_WRAPPER_CLOSE],
            [ts.SyntaxKind.GreaterThanToken]: [this.GREATER_THAN_WRAPPER_OPEN, this.GREATER_THAN_WRAPPER_CLOSE],
            [ts.SyntaxKind.GreaterThanEqualsToken]: [this.GREATER_THAN_EQUALS_WRAPPER_OPEN, this.GREATER_THAN_EQUALS_WRAPPER_CLOSE],
            [ts.SyntaxKind.LessThanToken]: [this.LESS_THAN_WRAPPER_OPEN, this.LESS_THAN_WRAPPER_CLOSE],
            [ts.SyntaxKind.LessThanEqualsToken]: [this.LESS_THAN_EQUALS_WRAPPER_OPEN, this.LESS_THAN_EQUALS_WRAPPER_CLOSE],
            [ts.SyntaxKind.PlusToken]: [this.PLUS_WRAPPER_OPEN, this.PLUS_WRAPPER_CLOSE],
            [ts.SyntaxKind.MinusToken]: [this.MINUS_WRAPPER_OPEN, this.MINUS_WRAPPER_CLOSE],
            [ts.SyntaxKind.AsteriskToken]: [this.MULTIPLY_WRAPPER_OPEN, this.MULTIPLY_WRAPPER_CLOSE],
            [ts.SyntaxKind.PercentToken]: [this.MOD_WRAPPER_OPEN, this.MOD_WRAPPER_CLOSE],
            [ts.SyntaxKind.SlashToken]: [this.DIVIDE_WRAPPER_OPEN, this.DIVIDE_WRAPPER_CLOSE],
        };
    }

    printNumericLiteral(node) {
        return `new BigDecimal("${node.text}")`;
    }

    printPropertyAssignment(node, identation) {
        const {name, initializer} = node;
        const nameAsString = this.printNode(name, 0);
        const valueAsString = this.printNode(initializer, identation);

        return this.getIden(identation) + `put(${nameAsString}, ${valueAsString.trim()});`;
    }

    printObjectLiteralExpression(node, identation) {
        if (node.properties.length === 0) {
            return 'new HashMap<String, Object>()';
        }
        const objectBody = node.properties.map((p) => this.printPropertyAssignment(p, identation + 1)).join('\n');
        return  `new HashMap<String, Object>() {{
${objectBody}
${this.getIden(identation)}}}`;
    }

    printArrayLiteralExpression(node, identation) {
        if (node.elements.length === 0) {
            return 'new ArrayList<Object>()';
        }
        const elements = node.elements.map((e) => {
            return this.printNode(e);
        }).join(", ");
        return `new ArrayList<Object>(Arrays.asList(${elements}))`;
    }

    printLengthProperty(node, identation, name = undefined) {
        const leftSide = this.printNode(node.expression, 0);
        const type = (global.checker as TypeChecker).getTypeAtLocation(node.expression);
        this.warnIfAnyType(node, type.flags, leftSide, "length");
        return this.isStringType(type.flags) ? `${leftSide}.length()` : `${leftSide}.size()`;
    }

    printMethodDefinition(node, identation) {
        let name = node.name.escapedText;
        name = this.transformMethodNameIfNeeded(name);

        let returnType = this.printFunctionType(node);

        let modifiers = this.printModifiers(node);
        const defaultAccess = this.METHOD_DEFAULT_ACCESS ? this.METHOD_DEFAULT_ACCESS + " ": "public ";
        modifiers = modifiers ? modifiers + " " : defaultAccess;

        modifiers = modifiers.indexOf("public") === -1 && modifiers.indexOf("private") === -1 && modifiers.indexOf("protected") === -1 ? defaultAccess + modifiers : modifiers;

        const methodOverride = this.getMethodOverride(node) as any;
        const isOverride = methodOverride !== undefined;
        if (isOverride) {
            modifiers = "@Override\n" + this.getIden(identation) + modifiers;
        }

        if (isOverride && (returnType === "Object" || returnType === "CompletableFuture<Object>")) {
            returnType = this.printFunctionType(methodOverride);
        }

        let parsedArgs = this.printMethodParameters(node);

        returnType = returnType ? returnType + " " : "void ";

        const methodToken = this.METHOD_TOKEN ? this.METHOD_TOKEN + " " : "";
        const methodDef = this.getIden(identation) + modifiers + returnType + methodToken + name
            + "(" + parsedArgs + ")";

        return this.printNodeCommentsIfAny(node, identation, methodDef);
    }

    printVariableDeclarationList(node,identation) {
        const declaration = node.declarations[0];

        if (this.removeVariableDeclarationForFunctionExpression && declaration?.initializer &&  ts.isFunctionExpression(declaration.initializer)) {
            return this.printNode(declaration.initializer, identation).trimEnd();
        }

        const varName = this.printNode(declaration.name);
        const isNew = declaration?.initializer && (declaration.initializer.kind === ts.SyntaxKind.NewExpression);
        
        let varType = this.DEFAULT_TYPE;
        if (declaration.type) {
            varType = this.printNode(declaration.type);
        } else if (declaration.initializer) {
            const type = global.checker.getTypeAtLocation(declaration.initializer);
            varType = this.getTypeFromRawType(type) || this.DEFAULT_TYPE;
        }

        if (this.VariableTypeReplacements[varType]) {
            varType = this.VariableTypeReplacements[varType];
        }

        const varToken = isNew ? 'var ' : varType + ' ' ;

        if (!declaration.initializer) {
            return this.getIden(identation) + varType + ' ' + varName + " = null";
        }
        const parsedValue = this.printNode(declaration.initializer, identation).trimStart();
        
        return this.getIden(identation) + varToken + varName + " = " + parsedValue;
    }

    printArrayIsArrayCall(node, identation, parsedArg = undefined) {
        return `(${parsedArg} instanceof List)`;
    }

    printObjectKeysCall(node, identation, parsedArg = undefined) {
        return `new ArrayList<Object>(((Map<String, Object>)${parsedArg}).keySet())`;
    }

    printObjectValuesCall(node, identation, parsedArg = undefined) {
        return `new ArrayList<Object>(((Map<String, Object>)${parsedArg}).values())`;
    }

    printJsonParseCall(node, identation, parsedArg = undefined) {
        return `parseJson(${parsedArg})`;
    }

    printJsonStringifyCall(node, identation, parsedArg = undefined) {
        return `json(${parsedArg})`; // make this customizable
    }

    printPromiseAllCall(node, identation, parsedArg = undefined) {
        return `CompletableFuture.allOf(${parsedArg}).join()`;
    }

    printMathFloorCall(node, identation, parsedArg = undefined) {
        return `(new BigDecimal(${parsedArg}.toString())).setScale(0, RoundingMode.FLOOR)`;
    }

    printMathRoundCall(node, identation, parsedArg = undefined) {
        return `(new BigDecimal(${parsedArg}.toString())).setScale(0, RoundingMode.HALF_UP)`;
    }

    printMathCeilCall(node, identation, parsedArg = undefined) {
        return `(new BigDecimal(${parsedArg}.toString())).setScale(0, RoundingMode.CEILING)`;
    }

    printNumberIsIntegerCall(node: any, identation: any, parsedArg?: any) {
        return `(${parsedArg} instanceof Integer || ${parsedArg} instanceof Long)`;
    }

    printArrayPushCall(node, identation, name = undefined, parsedArg = undefined) {
        return  `((List<Object>)${name}).add(${parsedArg})`;
    }

    printIncludesCall(node, identation, name = undefined, parsedArg = undefined) {
        return `${name}.contains(${parsedArg})`;
    }

    printIndexOfCall(node, identation, name = undefined, parsedArg = undefined) {
        return `${name}.indexOf(${parsedArg})`;
    }

    printSearchCall(node, identation, name = undefined, parsedArg = undefined) {
        return `((String)${name}).indexOf(${parsedArg})`;
    }

    printStartsWithCall(node, identation, name = undefined, parsedArg = undefined) {
        return `((String)${name}).startsWith(((String)${parsedArg}))`;
    }

    printEndsWithCall(node, identation, name = undefined, parsedArg = undefined) {
        return `((String)${name}).endsWith(((String)${parsedArg}))`;
    }

    printTrimCall(node, identation, name = undefined) {
        return `((String)${name}).trim()`;
    }

    printJoinCall(node, identation, name = undefined, parsedArg = undefined) {
        return `String.join(${parsedArg}, ((List<Object>)${name}))`;
    }

    printSplitCall(node, identation, name = undefined, parsedArg = undefined) {
        return `new ArrayList<String>(Arrays.asList(((String)${name}).split((String)${parsedArg})))`;
    }

    printConcatCall(node, identation, name = undefined, parsedArg = undefined) {
        return `Stream.concat(((${name} instanceof List) ? ((List<Object>>)${name}) : Arrays.asList(${name})).stream(), ((${parsedArg} instanceof List) ? ((List<Object>>)${parsedArg}) : Arrays.asList(${parsedArg})).stream()).collect(Collectors.toList())`;
    }

    printToFixedCall(node, identation, name = undefined, parsedArg = undefined) {
        return `String.format("%.${parsedArg}f", ${name})`;
    }

    printToStringCall(node, identation, name = undefined) {
        return `((Object)${name}).toString()`;
    }

    printToUpperCaseCall(node, identation, name = undefined) {
        return `((String)${name}).toUpperCase()`;
    }

    printToLowerCaseCall(node, identation, name = undefined) {
        return `((String)${name}).toLowerCase()`;
    }

    printShiftCall(node, identation, name = undefined) {
        return `((List<Object>)${name}).remove(0)`;
    }

    printReverseCall(node, identation, name = undefined) {
        return `Collections.reverse((List<Object>)${name})`;
    }

    printPopCall(node, identation, name = undefined) {
        return `((List<Object>)${name}).remove(((List<Object>)${name}).size() - 1)`;
    }

    printAssertCall(node, identation, parsedArgs) {
        return `assert ${parsedArgs}`;
    }

    printSliceCall(node, identation, name = undefined, parsedArg = undefined, parsedArg2 = undefined) {
        if (parsedArg2 === undefined){
            parsedArg2 = `${name}.length()`;
        }
        return `((String)${name}).substring(${parsedArg}, ${parsedArg2})`;
    }

    printReplaceCall(node, identation, name = undefined, parsedArg = undefined, parsedArg2 = undefined) {
        return `((String)${name}).replaceFirst((String)${parsedArg}, (String)${parsedArg2})`;
    }

    printReplaceAllCall(node, identation, name = undefined, parsedArg = undefined, parsedArg2 = undefined) {
        return `((String)${name}).replaceAll((String)${parsedArg}, (String)${parsedArg2})`;
    }

    printPadEndCall(node, identation, name, parsedArg, parsedArg2) {
        return `String.format("%-${parsedArg}s", ${name}).replace(' ', ${parsedArg2})`;
    }

    printPadStartCall(node, identation, name, parsedArg, parsedArg2) {
        return `String.format("%${parsedArg}s", ${name}).replace(' ', ${parsedArg2})`;
    }

    printDateNowCall(node, identation) {
        return "System.currentTimeMillis()";
    }

    printIdentifier(node) {
        let idValue = node.text ?? node.escapedText;

        if (this.ReservedKeywordsReplacements[idValue]) {
            idValue = this.ReservedKeywordsReplacements[idValue];
        }

        if (idValue === "undefined") {
            return this.NULL_TOKEN;
        }

        const symbol = global.checker.getSymbolAtLocation(node);
        if (symbol) {
            const declarations = symbol.getDeclarations();
            if (declarations && declarations.length > 0) {
                const declaration = declarations[0];
                if (ts.isClassDeclaration(declaration) && node.parent.kind !== ts.SyntaxKind.NewExpression) {
                    return `${idValue}.class`;
                }
            }
        }

        return this.transformIdentifier(node, idValue);
    }

    printConstructorDeclaration (node, identation) {
        const classNode = node.parent;
        const className = this.printNode(classNode.name, 0);
        const args = this.printMethodParameters(node);
        
        let constructorBody = this.printFunctionBody(node, identation);

        let superCall = '';
        const newBodyStatements = [];
        let hasSuperCall = false;

        node.body?.statements.forEach(statement => {
            if (ts.isExpressionStatement(statement) && ts.isCallExpression(statement.expression) && statement.expression.expression.kind === ts.SyntaxKind.SuperKeyword) {
                hasSuperCall = true;
                const superCallArgs = statement.expression.arguments.map(a => this.printNode(a, 0)).join(', ');
                superCall = this.getIden(identation + 1) + `super(${superCallArgs});\n`;
            } else {
                newBodyStatements.push(statement);
            }
        });
        
        const bodyText = newBodyStatements.map(s => this.printNode(s, identation + 1)).join('\n');

        constructorBody = ` {
${superCall}${bodyText}
${this.getIden(identation)}}`;

        return this.getIden(identation) + `public ${className}(${args})` + constructorBody;
    }

    printAsExpression(node, identation) {
        const type = this.printNode(node.type);
        const expression = this.printNode(node.expression, identation);
        return `((${type}) ${expression})`;
    }

    printOutOfOrderCallExpressionIfAny(node, identation) {
        if (node.expression.kind === ts.SyntaxKind.PropertyAccessExpression) {
            const expressionText = node.expression.getText().trim();
            const args = node.arguments;
            if (args.length === 1) {
                const parsedArg = this.printNode(args[0], 0);
                switch (expressionText) {
                case "Math.abs":
                    return `(new BigDecimal(${parsedArg}.toString())).abs()`;
                }
            } else if (args.length === 2)
            {
                const parsedArg1 = this.printNode(args[0], 0);
                const parsedArg2 = this.printNode(args[1], 0);
                switch (expressionText) {
                case "Math.min":
                    return `(new BigDecimal(${parsedArg1}.toString())).min(new BigDecimal(${parsedArg2}.toString()))`;
                case "Math.max":
                    return `(new BigDecimal(${parsedArg1}.toString())).max(new BigDecimal(${parsedArg2}.toString()))`;
                case "Math.pow":
                    return `(new BigDecimal(${parsedArg1}.toString())).pow(Integer.parseInt(${parsedArg2}.toString()))`;
                }
            }
        }
        return undefined;
    }

    printCustomBinaryExpressionIfAny(node, identation) {
        const left = node.left;
        const right = node.right;
        const op = node.operatorToken.kind;

        if (left.kind === ts.SyntaxKind.TypeOfExpression) {
            const rightText = right.getText().replace(/"/g, "'");
            const expression = left.expression;
            const target = this.printNode(expression, 0);
            if (rightText === "'string'") {
                return `${target} instanceof String`;
            }
            if (rightText === "'number'") {
                return `${target} instanceof Number`;
            }
            if (rightText === "'boolean'") {
                return `${target} instanceof Boolean`;
            }
            if (rightText === "'object'") {
                return `${target} instanceof Object`;
            }
        }

        if (op === ts.SyntaxKind.EqualsToken && left.kind === ts.SyntaxKind.ArrayLiteralExpression) {
            const arrayBindingPatternElements = left.elements;
            const parsedArrayBindingElements = arrayBindingPatternElements.map((e) => this.printNode(e, 0));
            const syntheticName = parsedArrayBindingElements.join("") + "Variable";

            let arrayBindingStatement = `Object[] ${syntheticName} = (Object[]) ${this.printNode(right, 0)};\n`;

            parsedArrayBindingElements.forEach((e, index) => {
                const statement = this.getIden(identation) + `Object ${e} = ${syntheticName}[${index}]`;
                if (index < parsedArrayBindingElements.length - 1) {
                    arrayBindingStatement += statement + ";\n";
                } else {
                    arrayBindingStatement += statement;
                }
            });

            return arrayBindingStatement;
        }

        if (op === ts.SyntaxKind.InKeyword) {
            return `((Map<String, Object>)${this.printNode(right, 0)}).containsKey(${this.printNode(left, 0)})`;
        }

        return undefined;
    }

    printThrowStatement(node, identation) {
        if (node.expression.kind === ts.SyntaxKind.NewExpression) {
            const newExpression = node.expression as ts.NewExpression;
            const errorType = this.printNode(newExpression.expression, 0);
            const errorArgs = newExpression.arguments.map(arg => this.printNode(arg, 0)).join(', ');
            return this.getIden(identation) + `throw new ${errorType}(${errorArgs});`;
        }
        return super.printThrowStatement(node, identation);
    }
}
