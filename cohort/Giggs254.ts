
interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const member: CohortMember = {
  name: "Ian Giggs Okochi",
  location: "Kenya",
  goals: [
    "Become a skilled full-stack software engineer",
    "Build practical and scalable web applications",
    "Improve my TypeScript, backend and frontend development skills"
  ],
  githubUrl: "https://github.com/Giggs254"
};

function introduce(member: CohortMember): string {
  const goals = member.goals.join(", ");

  return `Hello, my name is ${member.name}, and I am from ${member.location}. My goals are ${goals}. You can find me on GitHub at ${member.githubUrl ?? "GitHub not provided"}.`;
}

console.log(introduce(member));