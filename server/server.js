import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';


// Sample in-memory data for users
const users = [
    {
        id: '1',
        name: 'John Doe',
        email: 'john.doe@example.com',
        age: 30,
        isMarried: false
    },
    {
        id: '2',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        age: 25,
        isMarried: true
    },
    {
        id: '3',
        name: 'Alice Johnson',
        email: 'alice.johnson@example.com',
        age: 28,
        isMarried: true
    }
];

// Define GraphQL schema using SDL (Schema Definition Language)
const typeDefs = `
    type Query {
        getUsers: [User]
        getUserById(id: ID!): User
    }
    type Mutation {
        createUser(name: String!, email: String!, age: Int!, isMarried: Boolean!): User

    }
    type User {
        id: ID
        name: String
        email: String
        age: Int
        isMarried: Boolean

    }
`;

// Define resolvers for the schema fields to fetch data
const resolvers = {
    Query: {
        getUsers: () => { return users },
        getUserById: (parrent,args) => {
            const id = args.id;
            return users.find(user => user.id === id);
        }
    },
    Mutation: {
        createUser: (parrent,args) => {
            const { name, email, age, isMarried } = args;
            const newUser = {
                id: String(users.length + 1),
                name,
                email,
                age,
                isMarried
            };
            users.push(newUser);
            return newUser;
        }
    }
};


// Create an instance of the Apollo Server with the defined schema and resolvers
const server = new ApolloServer({
    typeDefs,
    resolvers,
});

// Start the server and listen on a 4000 port
const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
});

// Log the server URL to the console
console.log(`Server ready at ${url}`);