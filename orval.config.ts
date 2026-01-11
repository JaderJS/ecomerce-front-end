import { defineConfig } from 'orval';


export default defineConfig({
    rc: {
        input: {
            target: `http://localhost:3333/openapi/json`,
            // validation: true,
        },
        output: {
            target: "./src/api/react-query/generated.ts",
            client: 'react-query',
            override: {
                mutator: {
                    path: "./src/lib/axios.ts",
                    name: "customInstance"
                }
            }
        }
    },
    // fetch: {}
});