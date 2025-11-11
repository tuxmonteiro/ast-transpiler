import { Transpiler } from '../../../src/transpiler.js';
import { writeFileSync } from 'fs';

console.log("Starting transpilation...");

const transpiler = new Transpiler({
    java: {
        parser: {
            "ELEMENT_ACCESS_WRAPPER_OPEN": "getValue(",
            "ELEMENT_ACCESS_WRAPPER_CLOSE": ")"
        }  
    }
});

const FILE_INPUT = "./input/index.ts";
const FILE_OUTPUT = "./output/index.java";

const transpiledCode = transpiler.transpileJavaByPath(FILE_INPUT);
console.log("Transpilation finished.");

// handle imports (here we're making use of namespaces to access the method so there is not much to do)
const imports = transpiledCode.imports;
console.log(imports);

let requireStr = "";
imports.forEach(imp => {
    // custom logic to resolve ts->java imports
    if (imp.path === "./nonTranspilableHelper.js" && imp.name === 'nonTranspilableFeature') {
        requireStr = "import Helpers;";
    }
})


const finalCode = requireStr + '\n\n' + transpiledCode.content;

writeFileSync(FILE_OUTPUT, finalCode);
