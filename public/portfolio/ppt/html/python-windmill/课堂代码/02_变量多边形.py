# -*- coding: utf-8 -*-
import turtle
t = turtle.Turtle()
t.speed(3)
sides = 6
length = 80
color = "blue"
t.pencolor(color)
t.pensize(2)
for j in range(sides):
    t.forward(length)
    t.right(360 / sides)
turtle.done()
