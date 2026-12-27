# Spring Boot from Scratch (Maven Goals) — No Initializr

This guide offers a detailed, step-by-step approach to create a **Maven-based Spring Boot** app from scratch. No Spring Initializr, no UI — just terminal, one step at a time.

## TL;DR (10‑min flow)

- Generate a bare Maven project via archetype.
- Replace `pom.xml` with Spring Boot parent + starters.
- Create `DemoApplication` and a `ProductController`.
- Add `application.yml`.
- Run: `mvn spring-boot:run` → verify.
- Add tests → `mvn test`.
- Package: `mvn -DskipTests package`.

## Prerequisites

- **Java:** Install JDK 17 (LTS).  
    Verify installation:  
    ```bash
    java -version
    ```
- **Maven:** Version 3.9 or newer is recommended.  
    Verify installation:  
    ```bash
    mvn -version
    ```
- **IDE:** Use IntelliJ IDEA (Community or Ultimate), or Visual Studio Code with Java extensions.

## Generate a bare Maven project (archetype)

Use the canonical quickstart archetype and convert it to Spring Boot.

```bash
# Change these as you like
GROUP_ID=org.techspark
ARTIFACT_ID=tspark-springboot-maven

mvn -q archetype:generate \
    -DarchetypeGroupId=org.apache.maven.archetypes \
    -DarchetypeArtifactId=maven-archetype-quickstart \
    -DarchetypeVersion=1.4 \
    -DgroupId=${GROUP_ID} \
    -DartifactId=${ARTIFACT_ID} \
    -DinteractiveMode=false

cd ${ARTIFACT_ID}  
```

### What Does the Maven Archetype Command Create?

The `mvn archetype:generate` command creates a new Maven project using the "quickstart" archetype. This generates a basic Java project structure with the following artifacts:

- `pom.xml` : The Maven Project Object Model file. It defines project dependencies, build plugins, and metadata.
- `src/main/java/` : Directory for your main Java source code.
- `src/test/java/` : Directory for your test Java source code.
- `App.java` : A simple Java class with a main method (inside `src/main/java/org/techspark/`).
- `AppTest.java`: A basic JUnit test class (inside `src/test/java/org/techspark/`).

This structure follows Maven conventions, making it easy to build, test, and manage dependencies.

### Opening and Working with the Project in IntelliJ IDEA

1. **Open IntelliJ IDEA.**
2. **Import the Project:**
    - Go to **File > Open...**
    - Select the folder named `tspark-springboot-maven` (or your chosen artifact ID).
    - IntelliJ will detect the `pom.xml` and set up the project automatically.
3. **Explore the Project Structure:**
    - In the Project pane, you'll see `src/main/java` and `src/test/java`.
    - Open `App.java` to view the starter code.
4. **Run the Application:**
    - Right-click `App.java` and select **Run 'App.main()'**.
    - The output will appear in the Run pane.
5. **Run Tests:**
    - Right-click `AppTest.java` and select **Run 'AppTest'**.
    - Test results will show in the Run pane.
6. **Edit and Extend:**
    - Add new classes in `src/main/java`.
    - Add tests in `src/test/java`.
    - Manage dependencies in `pom.xml`.

*Tip:* IntelliJ IDEA provides code completion, refactoring, and integrated Maven support to streamline development.

## Convert `pom.xml` to Spring Boot (Java 17)

Replace your `pom.xml` with this minimal, production‑friendly one:

### What changed from the plain archetype POM?

- **Parent BOM:** Added  
    ```xml
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.x</version>
        <relativePath/> <!-- lookup parent from repository -->
    </parent>
    ```
    for managed dependency versions.

- **Java Level:** Set compiler  
    ```xml
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
    ```

- **Starters:** Replaced archetype’s plain dependencies (e.g., `junit:4.x`) with Spring Boot starters:
    - `spring-boot-starter-web` (web API)
    - `spring-boot-starter-validation` (Jakarta validation)
    - `spring-boot-starter-actuator` (ops endpoints, runtime scope)
    - `spring-boot-starter-test` (JUnit 5, AssertJ, MockMvc)

- **Plugin:** Added `spring-boot-maven-plugin` and set `mainClass` to your app entry (`org.techspark.DemoApplication`).

Here is the POM XML after the above changes

```xml
<?xml version="1.0" encoding="UTF-8"?>

<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.4</version>
        <relativePath/> <!-- lookup parent from repository -->
    </parent>

    <groupId>org.techspark</groupId>
    <artifactId>tspark-springboot-maven</artifactId>
    <version>1.0-SNAPSHOT</version>

    <name>tspark-springboot-maven</name>
    <!-- FIXME change it to the project's website -->
    <url>http://www.example.com</url>


    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <maven.compiler.source>17</maven.compiler.source>
        <maven.compiler.target>17</maven.compiler.target>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <!-- Optional but handy -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- Lombok (optional) -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>

        <!-- Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <pluginManagement>
            <plugins>
                <plugin>
                    <groupId>org.springframework.boot</groupId>
                    <artifactId>spring-boot-maven-plugin</artifactId>
                    <configuration>
                        <mainClass>org.techspark.DemoApplication</mainClass>
                    </configuration>
                </plugin>
                <plugin>
                    <groupId>org.apache.maven.plugins</groupId>
                    <artifactId>maven-compiler-plugin</artifactId>
                    <version>3.11.0</version>
                    <configuration>
                        <source>${maven.compiler.source}</source>
                        <target>${maven.compiler.target}</target>
                    </configuration>
                </plugin>
            </plugins>

        </pluginManagement>
    </build>
</project>
```

- **Cleanup:** Remove the archetype’s `App.java` and `AppTest.java` — you’ll add Boot equivalents.


### Create the Spring Boot application & controller

`src/main/java/org/techspark/DemoApplication.java`

```java
package org.techspark;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
```

`src/main/java/org/techspark/web/HelloController.java`

```java
package org.techspark.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/api/hello")
    public String hello() {
        return "👋 Hello from Spring Boot (built via Maven goals)!";
    }
}

```

`src/main/resources/application.yml`

```yaml

```

## Add the Maven Wrapper (Optional but recommended) 

Pin a consistent Maven version for your team/CI.

```bash
mvn -N wrapper:wrapper -Dmaven=3.9.8
# run wrapper thereafter
./mvnw -v
```

Commit mvnw, mvnw.cmd, and .mvn/wrapper/* to VCS.

## Run & verify

```bash
# with system Maven
mvn spring-boot:run
# or with wrapper
./mvnw spring-boot:run
```

Open: [http://localhost:8080/api/hello](Open: http://localhost:8080/api/hello)


## Add a quick test (JUnit + MockMvc)

